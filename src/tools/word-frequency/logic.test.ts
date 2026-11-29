import { describe, expect, it } from 'vitest';
import {
  DEFAULT_OPTIONS,
  countWords,
  formatShare,
  graphemeLength,
  hasFinalConsonant,
  segmentWords,
  stripKoreanParticle,
  toCsv,
} from './logic';

const opts = (patch: Partial<typeof DEFAULT_OPTIONS> = {}) => ({ ...DEFAULT_OPTIONS, ...patch });
const count = (text: string, patch: Partial<typeof DEFAULT_OPTIONS> = {}, stopwords = '') =>
  countWords(text, opts(patch), stopwords, 0);

describe('segmentWords', () => {
  it('splits on punctuation and keeps contractions whole', () => {
    expect(segmentWords("Don't stop, won't stop.")).toEqual(["Don't", 'stop', "won't", 'stop']);
  });

  it('drops emoji and symbols', () => {
    expect(segmentWords('좋아요 👍 정말')).toEqual(['좋아요', '정말']);
  });

  it('segments Chinese into dictionary words instead of single characters', () => {
    // ICU splits the name into 东京 / 大学 — two words, not four characters.
    expect(segmentWords('东京大学的学生')).toEqual(['东京', '大学', '的', '学生']);
  });

  it('keeps Japanese particles separate from the noun', () => {
    const words = segmentWords('東京大学の学生です');
    expect(words).toEqual(['東京', '大学', 'の', '学生', 'です']);
  });

  it('glues a hyphenated word back together', () => {
    expect(segmentWords('e-mail and well-known')).toEqual(['e-mail', 'and', 'well-known']);
    expect(segmentWords('a - b')).toEqual(['a', 'b']);
  });
});

describe('stripKoreanParticle', () => {
  it('strips a particle that needs a final consonant only after one', () => {
    expect(stripKoreanParticle('학교에서')).toBe('학교');
    expect(stripKoreanParticle('학교가')).toBe('학교');
    expect(stripKoreanParticle('나무가')).toBe('나무');
    expect(stripKoreanParticle('나무는')).toBe('나무');
    expect(stripKoreanParticle('사과를')).toBe('사과');
    expect(stripKoreanParticle('책을')).toBe('책'); // one-syllable noun in the list
  });

  it('leaves an impossible pairing alone (학교이 is not a written form)', () => {
    expect(stripKoreanParticle('학교이')).toBeNull();
    expect(stripKoreanParticle('나무가')).toBe('나무');
  });

  it('keeps 고양이 whole instead of cutting it to 고양', () => {
    expect(stripKoreanParticle('고양이')).toBeNull();
    expect(stripKoreanParticle('고양이는')).toBe('고양이');
    expect(stripKoreanParticle('고양이가')).toBe('고양이');
    // Nouns that end in 이 after a consonant are left alone (사람이, 어린이, 종이).
    expect(stripKoreanParticle('사람이')).toBeNull();
    expect(stripKoreanParticle('어린이')).toBeNull();
    expect(stripKoreanParticle('종이')).toBeNull();
  });

  it('never leaves an unlisted one-syllable stem', () => {
    expect(stripKoreanParticle('지도')).toBeNull(); // map → 지 is wrong
    expect(stripKoreanParticle('나무')).toBeNull(); // no particle at all
    expect(stripKoreanParticle('물도')).toBe('물'); // listed noun
  });

  it('strips the longer particle first (에서, 으로, 이랑)', () => {
    expect(stripKoreanParticle('집에서')).toBe('집'); // listed one-syllable noun
    expect(stripKoreanParticle('서울에서')).toBe('서울');
    expect(stripKoreanParticle('버스로')).toBe('버스');
    expect(stripKoreanParticle('친구랑')).toBe('친구');
  });

  it('ignores non-Hangul and Latin text', () => {
    expect(stripKoreanParticle('school에')).toBeNull();
    expect(stripKoreanParticle('schools')).toBeNull();
    expect(stripKoreanParticle('')).toBeNull();
  });
});

describe('hasFinalConsonant / graphemeLength', () => {
  it('detects 받침', () => {
    expect(hasFinalConsonant('학')).toBe(true);
    expect(hasFinalConsonant('나')).toBe(false);
    expect(hasFinalConsonant('A')).toBe(false);
    expect(hasFinalConsonant(undefined)).toBe(false);
  });

  it('counts graphemes, not UTF-16 units', () => {
    expect(graphemeLength('가')).toBe(1);
    expect(graphemeLength('👍🏽')).toBe(1);
    expect(graphemeLength('한글')).toBe(2);
    expect(graphemeLength('')).toBe(0);
  });
});

describe('countWords', () => {
  it('counts simple English text and ignores case by default', () => {
    const result = count('The cat and the dog. The end.');
    expect(result.totalWords).toBe(7);
    expect(result.entries[0]).toMatchObject({ word: 'the', count: 3 });
  });

  it('honours case sensitivity when requested', () => {
    const result = count('The the THE', { ignoreCase: false, minLength: 1 });
    expect(result.entries.map((e) => e.word).sort()).toEqual(['THE', 'The', 'the']);
  });

  it('drops numbers by default and keeps them when asked', () => {
    // ICU splits 2026년 into 2026 and 년, so the unit counts as its own word.
    expect(count('2026년 3.14 test', { minLength: 1 }).totalWords).toBe(2);
    expect(count('2026년 3.14 test', { minLength: 1, includeNumbers: true }).totalWords).toBe(4);
  });

  it('counts a hyphenated word as one and an apostrophe word as one', () => {
    const result = count("e-mail don't e-mail", { minLength: 1 });
    expect(result.entries.map((e) => e.word)).toEqual(['e-mail', "don't"]);
  });

  it('applies the minimum length in graphemes', () => {
    const result = count('a bb ccc', { minLength: 2 });
    expect(result.entries.map((e) => e.word)).toEqual(['bb', 'ccc']);
  });

  it('normalizes full-width and decomposed Hangul before comparing', () => {
    const decomposed = '학교'.normalize('NFD');
    const result = count(`학교 학교 ${decomposed}`, { minLength: 1 });
    expect(result.entries[0]).toMatchObject({ word: '학교', count: 3 });
  });

  it('merges Korean particles into one entry with the 받침 rule', () => {
    const result = count('학교에 학교에서 학교가 학교는 학교를 학교도');
    expect(result.entries).toHaveLength(1);
    expect(result.entries[0]).toMatchObject({ word: '학교', count: 6 });
  });

  it('does not merge different words that merely share a prefix', () => {
    const result = count('고양이 고양이과 고양이는');
    const words = result.entries.map((e) => e.word);
    expect(words).toContain('고양이');
    // 고양이과 keeps its 과: the stem would be 고양이 (3 syllables) but 과 after a vowel
    // is not the written pair (와 is), so the word is left as written.
    expect(words).toContain('고양이과');
  });

  it('removes stopwords after normalization', () => {
    const result = count('the cat and The dog', {}, 'the, and, THE');
    expect(result.entries.map((e) => e.word)).toEqual(['cat', 'dog']);
    expect(result.totalWords).toBe(2);
  });

  it('returns an empty result for empty input and whitespace', () => {
    for (const text of ['', '   ', '\n\n', '!!! ???']) {
      const result = count(text);
      expect(result.entries).toEqual([]);
      expect(result.totalWords).toBe(0);
      expect(result.uniqueWords).toBe(0);
    }
  });

  it('keeps first-appearance order for ties', () => {
    const result = count('b a c a b', { minLength: 1 });
    expect(result.entries.map((e) => e.word)).toEqual(['b', 'a', 'c']);
  });

  it('cuts the table at topN but reports the full unique count', () => {
    const result = countWords('a b c d e', { ...opts(), minLength: 1 }, '', 3);
    expect(result.entries).toHaveLength(3);
    expect(result.uniqueWords).toBe(5);
    expect(result.totalWords).toBe(5);
  });

  it('shares add up to 100 across the counted words', () => {
    const result = count('red red blue green');
    const sum = result.entries.reduce((acc, e) => acc + e.share, 0);
    expect(sum).toBeCloseTo(100, 6);
  });

  it('handles a long text without dropping words', () => {
    const text = Array.from({ length: 2000 }, (_, i) => (i % 7 === 0 ? 'alpha' : 'beta')).join(' ');
    const result = count(text);
    expect(result.totalWords).toBe(2000);
    expect(result.entries.find((e) => e.word === 'alpha')?.count).toBe(286);
  });
});

describe('formatShare / toCsv', () => {
  it('formats small and large shares', () => {
    expect(formatShare(0)).toBe('0%');
    expect(formatShare(0.04)).toBe('<0.1%');
    expect(formatShare(4.24)).toBe('4.2%');
    expect(formatShare(42.4)).toBe('42%');
  });

  it('writes a header and escapes commas and quotes', () => {
    const csv = toCsv([
      { word: 'school', count: 2, share: 50, firstIndex: 0 },
      { word: 'a,b', count: 1, share: 25, firstIndex: 1 },
      { word: 'say "hi"', count: 1, share: 25, firstIndex: 2 },
    ]);
    expect(csv.split('\n')[0]).toBe('word,count,percent');
    expect(csv).toContain('school,2,50.00');
    expect(csv).toContain('"a,b",1,25.00');
    expect(csv).toContain('"say ""hi""",1,25.00');
  });
});
