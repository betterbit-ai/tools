import { describe, expect, it } from 'vitest';
import {
  DEFAULT_OPTIONS,
  type DiffOptions,
  detectLanguage,
  diffText,
  diffTokens,
  splitLines,
  toPatch,
  tokenizeCode,
  tokenizeLine,
} from './logic';

const opts = (patch: Partial<DiffOptions> = {}): DiffOptions => ({ ...DEFAULT_OPTIONS, ...patch });
const kinds = (text: string, patch: Partial<DiffOptions> = {}) =>
  diffText(text, text, opts(patch)).rows.map((row) => row.kind);

/** Every line of both inputs must appear in the rows in order — nothing lost, nothing added. */
function reconstruct(leftText: string, rightText: string, options = DEFAULT_OPTIONS) {
  const result = diffText(leftText, rightText, options);
  const left = result.rows.filter((row) => row.leftNo !== null).map((row) => row.left);
  const right = result.rows.filter((row) => row.rightNo !== null).map((row) => row.right);
  expect(left).toEqual(splitLines(leftText));
  expect(right).toEqual(splitLines(rightText));
  return result;
}

describe('splitLines', () => {
  it('normalizes CRLF and drops the trailing newline', () => {
    expect(splitLines('a\r\nb\r\n')).toEqual(['a', 'b']);
    expect(splitLines('a\nb')).toEqual(['a', 'b']);
    expect(splitLines('')).toEqual([]);
    expect(splitLines('\n')).toEqual(['']);
  });
});

describe('diffText', () => {
  it('reports an identical file as unchanged', () => {
    const result = diffText('a\nb\nc', 'a\nb\nc');
    expect(result.added).toBe(0);
    expect(result.removed).toBe(0);
    expect(result.unchanged).toBe(3);
    expect(result.hunks).toBe(0);
    expect(result.rows.every((row) => row.kind === 'equal')).toBe(true);
  });

  it('marks an insertion without touching the neighbouring lines', () => {
    const result = reconstruct('a\nb', 'a\nx\nb');
    expect(result.added).toBe(1);
    expect(result.removed).toBe(0);
    expect(result.rows.map((row) => row.kind)).toEqual(['equal', 'insert', 'equal']);
    const inserted = result.rows[1];
    expect(inserted.right).toBe('x');
    expect(inserted.left).toBeNull();
    expect(inserted.rightNo).toBe(2);
  });

  it('marks a deletion', () => {
    const result = reconstruct('a\nb\nc', 'a\nc');
    expect(result.removed).toBe(1);
    expect(result.rows.map((row) => row.kind)).toEqual(['equal', 'delete', 'equal']);
    expect(result.rows[1].leftNo).toBe(2);
    expect(result.rows[1].rightNo).toBeNull();
  });

  it('pairs a changed line into a replace row with word segments', () => {
    const result = reconstruct('const a = 1;', 'const a = 2;');
    expect(result.rows).toHaveLength(1);
    const row = result.rows[0];
    expect(row.kind).toBe('replace');
    expect(row.leftSegments?.some((segment) => segment.changed)).toBe(true);
    const changedLeft = row
      .leftSegments!.filter((segment) => segment.changed)
      .map((segment) => segment.text)
      .join('');
    expect(changedLeft).toBe('1');
    const changedRight = row
      .rightSegments!.filter((segment) => segment.changed)
      .map((segment) => segment.text)
      .join('');
    expect(changedRight).toBe('2');
  });

  it('pairs multiple changed lines one to one', () => {
    const result = reconstruct('a1\na2\na3', 'b1\nb2\nb3');
    expect(result.rows.map((row) => row.kind)).toEqual(['replace', 'replace', 'replace']);
    expect(result.added).toBe(3);
    expect(result.removed).toBe(3);
  });

  it('handles a replacement with a different number of lines', () => {
    const result = reconstruct('one\ntwo\nthree', 'ONE\nTHREE\nfour');
    expect(result.added).toBe(3);
    expect(result.removed).toBe(3);
    // The rows must still cover both sides in order, whatever pairing was chosen.
    expect(result.rows.filter((row) => row.leftNo !== null)).toHaveLength(3);
    expect(result.rows.filter((row) => row.rightNo !== null)).toHaveLength(3);
  });

  it('keeps Korean and emoji lines intact', () => {
    const result = reconstruct('안녕하세요 👍\n두 번째 줄', '안녕하세요 👍\n세 번째 줄');
    expect(result.rows[0].left).toBe('안녕하세요 👍');
    expect(result.rows[1].kind).toBe('replace');
  });

  it('counts hunks, not changed rows', () => {
    const result = diffText('a\nb\nc\nd\ne\nf', 'A\nb\nc\nd\ne\nF');
    expect(result.hunks).toBe(2);
  });

  it('compares exactly by default and ignores whitespace only when asked', () => {
    expect(diffText('a b', 'a  b').added).toBe(1);
    expect(diffText('a b', 'a  b', opts({ whitespace: 'all' })).added).toBe(0);
    expect(diffText('a   ', 'a', opts({ whitespace: 'trailing' })).added).toBe(0);
    expect(diffText('a   ', 'a', opts({ whitespace: 'none' })).added).toBe(1);
  });

  it('ignores case only when asked', () => {
    expect(diffText('Total', 'total').added).toBe(1);
    expect(diffText('Total', 'total', opts({ ignoreCase: true })).added).toBe(0);
  });

  it('treats a blank line as equal when blank lines are ignored', () => {
    // The rows still carry the blank line; only the comparison ignores it, so it shows as equal.
    const result = diffText('a\n\nb', 'a\nb', opts({ ignoreBlankLines: true }));
    expect(result.added).toBe(0);
  });

  it('handles empty inputs', () => {
    expect(diffText('', '').rows).toEqual([]);
    const inserted = diffText('', 'a\nb');
    expect(inserted.added).toBe(2);
    expect(inserted.rows.every((row) => row.kind === 'insert')).toBe(true);
    const removed = diffText('a\nb', '');
    expect(removed.removed).toBe(2);
    expect(removed.rows.every((row) => row.kind === 'delete')).toBe(true);
  });

  it('stays fast on a large file with one edit', () => {
    const lines = Array.from({ length: 1900 }, (_, index) => `line ${index}`);
    const started = Date.now();
    const result = diffText(lines.join('\n'), [...lines.slice(0, 950), 'changed', ...lines.slice(950)].join('\n'));
    const elapsed = Date.now() - started;
    expect(result.added).toBe(1);
    expect(result.removed).toBe(0);
    expect(elapsed).toBeLessThan(2000);
  });

  it('trims input beyond the line cap and says so', () => {
    const big = Array.from({ length: 2100 }, (_, index) => `l${index}`).join('\n');
    const result = diffText(big, big);
    expect(result.trimmed).toBe(true);
  });
});

describe('diffTokens', () => {
  it('keeps every character and marks only the changed word', () => {
    const result = diffTokens('const value = 10;', 'const value = 20;', DEFAULT_OPTIONS);
    expect(result.left.map((segment) => segment.text).join('')).toBe('const value = 10;');
    expect(result.right.map((segment) => segment.text).join('')).toBe('const value = 20;');
    expect(
      result.left
        .filter((segment) => segment.changed)
        .map((segment) => segment.text)
        .join(''),
    ).toBe('10');
  });

  it('marks a whole inserted phrase', () => {
    const result = diffTokens('a', 'a b c', DEFAULT_OPTIONS);
    expect(
      result.right
        .filter((segment) => segment.changed)
        .map((segment) => segment.text)
        .join(''),
    ).toBe(' b c');
  });

  it('handles empty lines', () => {
    const result = diffTokens('', 'x', DEFAULT_OPTIONS);
    expect(result.left.map((segment) => segment.text).join('')).toBe('');
    expect(result.right.map((segment) => segment.text).join('')).toBe('x');
  });
});

describe('tokenizeLine', () => {
  it('rebuilds the line exactly', () => {
    for (const line of ['const a = 1;', '  들여쓰기  ', 'a,b;c', '👋🏽 hello']) {
      expect(tokenizeLine(line).join('')).toBe(line);
    }
  });
});

describe('toPatch', () => {
  it('writes a unified diff with context for a one-line change', () => {
    const left = 'a\nb\nc\nd\ne';
    const right = 'a\nb\nC\nd\ne';
    const patch = toPatch(left, right, diffText(left, right));
    expect(patch.startsWith('--- original\n+++ changed\n')).toBe(true);
    expect(patch).toMatch(/@@ -\d+,\d+ \+\d+,\d+ @@/);
    expect(patch).toContain('-c');
    expect(patch).toContain('+C');
    expect(patch).toContain(' a');
  });

  it('writes one hunk per distant change', () => {
    const left = Array.from({ length: 30 }, (_, index) => `line ${index}`).join('\n');
    const right = left.replace('line 2', 'LINE 2').replace('line 27', 'LINE 27');
    const patch = toPatch(left, right, diffText(left, right));
    expect((patch.match(/@@ /g) ?? []).length).toBe(2);
  });

  it('returns just the header when nothing changed', () => {
    const patch = toPatch('a', 'a', diffText('a', 'a'));
    expect(patch).toBe('--- original\n+++ changed\n');
  });
});

describe('syntax highlighting', () => {
  it('detects the language from a filename first', () => {
    expect(detectLanguage('', 'app.ts')).toBe('js');
    expect(detectLanguage('', 'main.py')).toBe('python');
    expect(detectLanguage('', 'data.JSON')).toBe('json');
    expect(detectLanguage('', 'style.css')).toBe('css');
    expect(detectLanguage('', 'README.md')).toBe('plain');
  });

  it('detects from content when there is no filename', () => {
    expect(detectLanguage('{"a": 1}')).toBe('json');
    expect(detectLanguage('def main():\n  pass')).toBe('python');
    expect(detectLanguage('const x = () => 1')).toBe('js');
    expect(detectLanguage('select * from users')).toBe('sql');
    expect(detectLanguage('<!DOCTYPE html>\n<div>')).toBe('html');
    expect(detectLanguage('')).toBe('plain');
  });

  it('marks comments, strings, numbers and keywords', () => {
    const tokens = tokenizeCode('const s = "hi"; let n = 42; // note', 'js');
    const kinds = tokens.map((token) => token.kind);
    expect(kinds).toContain('keyword');
    expect(kinds).toContain('string');
    expect(kinds).toContain('number');
    expect(kinds).toContain('comment');
    expect(tokens.map((token) => token.text).join('')).toBe('const s = "hi"; let n = 42; // note');
  });

  it('treats # as a comment only in Python', () => {
    expect(tokenizeCode('# hi', 'python').some((token) => token.kind === 'comment')).toBe(true);
    expect(tokenizeCode('# hi', 'js').some((token) => token.kind === 'comment')).toBe(false);
  });

  it('highlights JSON keys separately from values', () => {
    const tokens = tokenizeCode('"name": "value", "n": 3', 'json');
    expect(tokens.find((token) => token.text === '"name"')?.kind).toBe('attr');
    expect(tokens.some((token) => token.kind === 'string')).toBe(true);
    expect(tokens.some((token) => token.kind === 'number')).toBe(true);
  });

  it('highlights SQL keywords case-insensitively', () => {
    expect(tokenizeCode('SELECT * FROM t', 'sql').filter((token) => token.kind === 'keyword')).toHaveLength(2);
  });

  it('highlights HTML tags and attributes', () => {
    const tokens = tokenizeCode('<a href="/x">link</a>', 'html');
    expect(tokens.some((token) => token.kind === 'tag')).toBe(true);
    expect(tokens.some((token) => token.kind === 'attr')).toBe(true);
  });

  it('keeps the text exactly for every language', () => {
    const line = 'const a = "x" + 1; // note';
    for (const language of ['plain', 'js', 'python', 'json', 'css', 'sql', 'html'] as const) {
      expect(
        tokenizeCode(line, language)
          .map((token) => token.text)
          .join(''),
      ).toBe(line);
    }
  });

  it('survives an unterminated string', () => {
    const tokens = tokenizeCode('const a = "unterminated', 'js');
    expect(tokens.map((token) => token.text).join('')).toBe('const a = "unterminated');
  });
});
