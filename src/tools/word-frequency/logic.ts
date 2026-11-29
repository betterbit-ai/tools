/**
 * Pure word-frequency logic — no DOM, no Preact. Everything testable lives here.
 *
 * Counting rules, in the order they are applied to a raw segment:
 *   1. Unicode-normalize to NFC, then lower-case when `ignoreCase` is on.
 *   2. Drop segments that are not word-like (punctuation, symbols, whitespace).
 *   3. Drop pure numbers unless `includeNumbers` is on.
 *   4. Drop words shorter than `minLength` (counted in grapheme clusters).
 *   5. With `stripParticles`, remove one Korean particle — using the 받침 (final
 *      consonant) to choose between 이/가, 은/는, 을/를, 과/와 and friends, so that
 *      고양이 keeps its 이 instead of being cut to 고양.
 *   6. Drop stopwords (compared after the same normalization).
 *
 * Segmentation uses Intl.Segmenter's word granularity, which carries ICU's dictionary
 * data for Chinese and Japanese, so 東京大学 is split the way a reader would split it
 * rather than into single characters. Korean is agglutinative: ICU returns the eojeol
 * (학교에서) as one segment, which is why particle stripping exists.
 */

export interface CountOptions {
  /** Count The and the as one word. */
  ignoreCase: boolean;
  /** Keep tokens made only of digits (2026, 3.14). */
  includeNumbers: boolean;
  /** Remove one trailing Korean particle from Hangul words (학교에서 → 학교). */
  stripParticles: boolean;
  /** Minimum length in grapheme clusters. 1 keeps everything. */
  minLength: number;
}

export interface WordEntry {
  word: string;
  count: number;
  /** Share of all counted words, 0–100, unrounded. */
  share: number;
  /** Index of the first counted occurrence, so ties keep reading order. */
  firstIndex: number;
}

export interface FrequencyResult {
  entries: WordEntry[];
  /** Words counted after every filter (the denominator of `share`). */
  totalWords: number;
  /** Distinct words before the top-N cut. */
  uniqueWords: number;
  /** Tokens dropped by a filter, for the "what was ignored" line. */
  dropped: number;
}

export const DEFAULT_OPTIONS: CountOptions = {
  ignoreCase: true,
  includeNumbers: false,
  stripParticles: true,
  minLength: 2,
};

/** Particles that attach regardless of the final consonant. */
const PLAIN_PARTICLES = [
  '에서',
  '에게',
  '한테',
  '께서',
  '으로서',
  '으로써',
  '부터',
  '까지',
  '처럼',
  '보다',
  '하고',
  '이랑',
  '이나',
  '라도',
  '조차',
  '마저',
  '밖에',
  '께',
  '의',
  '에',
  '도',
  '만',
  '과',
  '와',
  '로',
  '랑',
  '나',
  '이',
  '가',
  '은',
  '는',
  '을',
  '를',
] as const;

const graphemeSeg = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
const wordSeg = new Intl.Segmenter(undefined, { granularity: 'word' });

const HANGUL_START = 0xac00;
const HANGUL_END = 0xd7a3;

/** True for a syllable block (가–힣). Jamo and Hanja are not stripped. */
export function isHangulSyllable(char: string | undefined): boolean {
  if (!char) return false;
  const code = char.codePointAt(0) ?? 0;
  return code >= HANGUL_START && code <= HANGUL_END;
}

/** A syllable with a final consonant (받침): 학교(ㄱ) vs 나무(none). */
export function hasFinalConsonant(char: string | undefined): boolean {
  if (!isHangulSyllable(char)) return false;
  const code = (char as string).codePointAt(0)!;
  return (code - HANGUL_START) % 28 !== 0;
}

export function isAllHangul(word: string): boolean {
  const chars = [...word];
  return chars.length > 0 && chars.every((c) => isHangulSyllable(c));
}

/**
 * The particle pairs whose form depends on the previous syllable's 받침. The first
 * entry is used after a consonant, the second after a vowel.
 */
const PAIRED_PARTICLES: [string, string][] = [
  ['이', '가'],
  ['은', '는'],
  ['을', '를'],
  ['과', '와'],
  ['으로', '로'],
  ['이랑', '랑'],
  ['이나', '나'],
];

/** One-syllable nouns that are words on their own, so a particle may be stripped. */
const ONE_SYLLABLE_NOUNS = new Set(
  '책 물 집 밥 차 돈 산 강 불 눈 비 손 발 몸 문 길 빛 술 약 꽃 별 달 해 칼 펜 컵 옷 방 잎 흙 돌 쌀 콩 솥 글 몫 힘 꿈 맘 땀 뼈 피 살 털 새 개 소 말 쥐 벌 귤 배 감 밤 대 파 나 너 저'.split(
    ' ',
  ),
);

function stemIsUsable(stem: string): boolean {
  const length = [...stem].length;
  return length >= 2 || (length === 1 && ONE_SYLLABLE_NOUNS.has(stem));
}

/**
 * Removes one Korean particle from the end of `word`. Returns the stem, or null when
 * no particle is removed. Only Hangul words are touched; a Latin word with a Hangul
 * particle attached is left alone. The stem keeps at least two syllables, unless it is
 * a listed one-syllable noun — that guard is what keeps 지도 (map) from becoming 지.
 *
 * 이 after a final consonant is left alone on purpose: 고양이, 종이 and 어린이 are nouns
 * that end in 이, and cutting them would invent 고양, 종 and 어린. Only a listed
 * one-syllable noun is accepted as a stem there (책이 → 책).
 */
export function stripKoreanParticle(word: string): string | null {
  if (!isAllHangul(word)) return null;
  const chars = [...word];

  // Longest match first: 에서 before 에, 으로 before 로.
  for (const particle of PLAIN_PARTICLES) {
    if (!word.endsWith(particle)) continue;
    const stem = chars.slice(0, chars.length - [...particle].length).join('');
    if (!stemIsUsable(stem)) continue;
    // The paired particles also appear in the plain list; skip them here so the
    // 받침 rule below decides which spelling is legitimate.
    if (PAIRED_PARTICLES.some(([afterConsonant, afterVowel]) => particle === afterConsonant || particle === afterVowel))
      continue;
    return stem;
  }

  for (const [afterConsonant, afterVowel] of PAIRED_PARTICLES) {
    for (const particle of [afterConsonant, afterVowel]) {
      if (!word.endsWith(particle)) continue;
      const stemChars = chars.slice(0, chars.length - [...particle].length);
      const stem = stemChars.join('');
      if (!stemIsUsable(stem)) continue;
      const legal = hasFinalConsonant(stemChars.at(-1)) ? afterConsonant : afterVowel;
      // 학교이 / 나무가 are not the forms Korean actually writes, so leave them alone:
      // they are more likely part of the word (e.g. an ending) than a particle.
      if (particle !== legal) continue;
      if (particle === '이' && !([...stem].length === 1 && ONE_SYLLABLE_NOUNS.has(stem))) continue;
      return stem;
    }
  }
  return null;
}

/** Length in user-perceived characters (an emoji or a decomposed jamo counts once). */
export function graphemeLength(text: string): number {
  let n = 0;
  for (const _ of graphemeSeg.segment(text)) n++;
  return n;
}

/** Splits text into word-like segments. Exported so tests can pin the segmentation. */
export function segmentWords(text: string): string[] {
  const normalized = text.normalize('NFC');
  if (!normalized) return [];
  const parts = [...wordSeg.segment(normalized)];
  const words: string[] = [];
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    // Intl.Segmenter breaks e-mail into e / - / mail; a hyphen between two word-like
    // segments belongs to the word, so glue it onto the previous one.
    if (!part.isWordLike) {
      if (part.segment === '-' && words.length > 0 && parts[i + 1]?.isWordLike) {
        words[words.length - 1] += '-';
        continue;
      }
      continue;
    }
    const previous = words.at(-1);
    if (previous?.endsWith('-')) words[words.length - 1] = previous + part.segment;
    else words.push(part.segment);
  }
  return words;
}

const NUMBER_ONLY = /^[\d.,]+$/;

function normalizeWord(word: string, options: CountOptions): string {
  return options.ignoreCase ? word.toLowerCase() : word;
}

function parseStopwords(stopwords: string, options: CountOptions): Set<string> {
  const set = new Set<string>();
  for (const raw of stopwords.split(/[\n,]/)) {
    const word = raw.trim();
    if (!word) continue;
    set.add(normalizeWord(word.normalize('NFC'), options));
  }
  return set;
}

/**
 * Counts word frequencies. `topN` cuts the table after sorting; 0 means no cut.
 */
export function countWords(text: string, options: CountOptions, stopwords = '', topN = 50): FrequencyResult {
  const stop = parseStopwords(stopwords, options);
  const segments = segmentWords(text);
  const counts = new Map<string, { count: number; firstIndex: number }>();
  let totalWords = 0;
  let dropped = 0;

  for (const raw of segments) {
    if (NUMBER_ONLY.test(raw) && !options.includeNumbers) {
      dropped++;
      continue;
    }
    let word = normalizeWord(raw, options);
    if (options.stripParticles) {
      const stem = stripKoreanParticle(word);
      if (stem) word = normalizeWord(stem, options);
    }
    if (graphemeLength(word) < options.minLength) {
      dropped++;
      continue;
    }
    if (stop.has(word)) {
      dropped++;
      continue;
    }
    const seen = counts.get(word);
    if (seen) seen.count++;
    else counts.set(word, { count: 1, firstIndex: totalWords });
    totalWords++;
  }

  const entries: WordEntry[] = [...counts.entries()].map(([word, { count, firstIndex }]) => ({
    word,
    count,
    share: totalWords ? (count / totalWords) * 100 : 0,
    firstIndex,
  }));
  entries.sort((a, b) => b.count - a.count || a.firstIndex - b.firstIndex);

  const uniqueWords = entries.length;
  const shown = topN > 0 ? entries.slice(0, topN) : entries;
  return { entries: shown, totalWords, uniqueWords, dropped };
}

/** Percent for display, keeping one decimal below 10% so a rare word isn't "0%". */
export function formatShare(share: number): string {
  if (share === 0) return '0%';
  if (share < 0.1) return '<0.1%';
  if (share < 10) return `${share.toFixed(1)}%`;
  return `${share.toFixed(0)}%`;
}

/** CSV cell: quote when the value contains a delimiter, quote or newline. */
function csvCell(value: string): string {
  return /[",\n\r]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

/**
 * CSV of the table. A UTF-8 BOM is prepended by the caller when downloading, so Excel
 * reads Hangul correctly; the returned string itself stays plain.
 */
export function toCsv(entries: WordEntry[]): string {
  const lines = ['word,count,percent'];
  for (const entry of entries) lines.push(`${csvCell(entry.word)},${entry.count},${entry.share.toFixed(2)}`);
  return lines.join('\n');
}

/** Words to ignore per locale, kept short and honest — a starting point, not a lexicon. */
export const DEFAULT_STOPWORDS: Record<'en' | 'ko', string> = {
  en: 'the and for that with this from have not you are was were they will would can could should about into than then them there their what when where which while who whom why how also just more most some such only very been being does did done doing over under again further once here both each few other own same too s',
  ko: '그리고 하지만 그래서 그러나 또한 특히 이것 저것 그것 우리 저희 여러분 때문 경우 정도 그것들 있습니다 합니다 입니다 했다 한다 있는 없는 같다 이다 아니다 및 등 수 것 들 때 이 그 저 것',
};
