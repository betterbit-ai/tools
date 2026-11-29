/**
 * Pure diff logic for the code diff checker — no DOM, no Preact.
 *
 * Two levels of comparison. Lines are matched first with an LCS table (capped so a paste
 * cannot lock the tab), then a run of removed lines followed by added lines is paired up and
 * each pair is compared token by token, which is what produces the highlighted words inside
 * a changed line. Ignore options (whitespace, case, blank lines) only change the comparison
 * key, never the text that is displayed or exported.
 */

export type LineKind = 'equal' | 'insert' | 'delete' | 'replace';

export interface Segment {
  text: string;
  /** True when this part of the line differs from the other side. */
  changed: boolean;
}

export interface DiffRow {
  kind: LineKind;
  /** Line number on the original side, or null for an inserted line. */
  leftNo: number | null;
  /** Line number on the changed side, or null for a removed line. */
  rightNo: number | null;
  left: string | null;
  right: string | null;
  /** Word-level split of a changed pair, present only for `replace` rows. */
  leftSegments?: Segment[];
  rightSegments?: Segment[];
}

export interface DiffResult {
  rows: DiffRow[];
  added: number;
  removed: number;
  unchanged: number;
  /** Groups of consecutive changed rows. */
  hunks: number;
  /** True when the comparison used trimmed input. */
  trimmed: boolean;
}

export interface DiffOptions {
  /** none: compare exactly; trailing: ignore trailing spaces; all: collapse all whitespace. */
  whitespace: 'none' | 'trailing' | 'all';
  ignoreCase: boolean;
  ignoreBlankLines: boolean;
}

export const DEFAULT_OPTIONS: DiffOptions = {
  whitespace: 'none',
  ignoreCase: false,
  ignoreBlankLines: false,
};

/** Both sides are cut to this many lines so the LCS table stays small. */
export const MAX_LINES = 2000;
/** Tokens per line for the intra-line comparison. */
export const MAX_TOKENS = 400;

export function splitLines(text: string): string[] {
  const normalized = text.replace(/\r\n?/g, '\n');
  if (normalized === '') return [];
  const lines = normalized.split('\n');
  // A trailing newline is not an extra empty line in most diff tools.
  if (lines.at(-1) === '') lines.pop();
  return lines;
}

/** The string a line is compared by — never what is displayed. */
export function compareKey(line: string, options: DiffOptions): string {
  let key = line;
  if (options.whitespace === 'all') key = key.replace(/\s+/g, ' ').trim();
  else if (options.whitespace === 'trailing') key = key.replace(/[ \t]+$/, '');
  if (options.ignoreCase) key = key.toLowerCase();
  return key;
}

/** Longest common subsequence over two arrays of strings, as index pairs. */
function lcsPairs(a: string[], b: string[]): [number, number][] {
  const n = a.length;
  const m = b.length;
  if (n === 0 || m === 0) return [];
  const width = m + 1;
  const table = new Uint16Array((n + 1) * width);
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      table[i * width + j] =
        a[i] === b[j]
          ? table[(i + 1) * width + j + 1] + 1
          : Math.max(table[(i + 1) * width + j], table[i * width + j + 1]);
    }
  }
  const pairs: [number, number][] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      pairs.push([i, j]);
      i++;
      j++;
    } else if (table[(i + 1) * width + j] >= table[i * width + j + 1]) i++;
    else j++;
  }
  return pairs;
}

/** Token split that keeps every character, so joining the tokens rebuilds the line. */
export function tokenizeLine(line: string): string[] {
  const tokens = line.match(/\s+|[A-Za-z0-9_$]+|[^\sA-Za-z0-9_$]/gu) ?? [];
  return tokens;
}

export interface TokenDiff {
  left: Segment[];
  right: Segment[];
}

/** Word-level comparison of one changed line pair. */
export function diffTokens(left: string, right: string, options: DiffOptions): TokenDiff {
  const a = tokenizeLine(left).slice(0, MAX_TOKENS);
  const b = tokenizeLine(right).slice(0, MAX_TOKENS);
  const leftTruncated = tokenizeLine(left).length > MAX_TOKENS;
  const rightTruncated = tokenizeLine(right).length > MAX_TOKENS;
  const keyOf = (token: string) => compareKey(token, options);
  const pairs = lcsPairs(a.map(keyOf), b.map(keyOf));

  const leftSegments: Segment[] = [];
  const rightSegments: Segment[] = [];
  const push = (list: Segment[], text: string, changed: boolean) => {
    if (!text) return;
    const last = list.at(-1);
    if (last && last.changed === changed) last.text += text;
    else list.push({ text, changed });
  };

  let ai = 0;
  let bi = 0;
  for (const [i, j] of pairs) {
    for (; ai < i; ai++) push(leftSegments, a[ai], true);
    for (; bi < j; bi++) push(rightSegments, b[bi], true);
    push(leftSegments, a[i], false);
    push(rightSegments, b[j], false);
    ai = i + 1;
    bi = j + 1;
  }
  for (; ai < a.length; ai++) push(leftSegments, a[ai], true);
  for (; bi < b.length; bi++) push(rightSegments, b[bi], true);
  // Anything past the token cap is shown unchanged rather than dropped.
  if (leftTruncated) {
    const rest = tokenizeLine(left).slice(MAX_TOKENS).join('');
    if (rest) push(leftSegments, rest, false);
  }
  if (rightTruncated) {
    const rest = tokenizeLine(right).slice(MAX_TOKENS).join('');
    if (rest) push(rightSegments, rest, false);
  }

  if (leftSegments.length === 0) leftSegments.push({ text: '', changed: false });
  if (rightSegments.length === 0) rightSegments.push({ text: '', changed: false });
  return { left: leftSegments, right: rightSegments };
}

/** Longest-prefix / suffix trim, so a one-line edit in a long file stays fast. */
function trimCommon(a: string[], b: string[]): { prefix: number; suffix: number } {
  let prefix = 0;
  while (prefix < a.length && prefix < b.length && a[prefix] === b[prefix]) prefix++;
  let suffix = 0;
  while (
    suffix < a.length - prefix &&
    suffix < b.length - prefix &&
    a[a.length - 1 - suffix] === b[b.length - 1 - suffix]
  )
    suffix++;
  return { prefix, suffix };
}

export function diffText(leftText: string, rightText: string, options: DiffOptions = DEFAULT_OPTIONS): DiffResult {
  const leftAll = splitLines(leftText);
  const rightAll = splitLines(rightText);
  const trimmed = leftAll.length > MAX_LINES || rightAll.length > MAX_LINES;
  const leftLines = leftAll.slice(0, MAX_LINES);
  const rightLines = rightAll.slice(0, MAX_LINES);
  const leftKeys = leftLines.map((line) => compareKey(line, options));
  const rightKeys = rightLines.map((line) => compareKey(line, options));

  const { prefix, suffix } = trimCommon(leftKeys, rightKeys);
  const midLeft = leftKeys.slice(prefix, leftKeys.length - suffix);
  const midRight = rightKeys.slice(prefix, rightKeys.length - suffix);
  const pairs = lcsPairs(midLeft, midRight);

  // Walk both middles, emitting equal / delete / insert runs.
  type Op = { kind: 'equal' | 'delete' | 'insert'; l: number; r: number };
  const ops: Op[] = [];
  let li = 0;
  let ri = 0;
  const pushOp = (kind: Op['kind'], l: number, r: number) => ops.push({ kind, l, r });
  for (const [i, j] of pairs) {
    for (; li < i; li++) pushOp('delete', prefix + li, 0);
    for (; ri < j; ri++) pushOp('insert', 0, prefix + ri);
    pushOp('equal', prefix + li, prefix + ri);
    li = i + 1;
    ri = j + 1;
  }
  for (; li < midLeft.length; li++) pushOp('delete', prefix + li, 0);
  for (; ri < midRight.length; ri++) pushOp('insert', 0, prefix + ri);

  const rows: DiffRow[] = [];
  for (let index = 0; index < prefix; index++)
    rows.push({
      kind: 'equal',
      leftNo: index + 1,
      rightNo: index + 1,
      left: leftLines[index],
      right: rightLines[index],
    });

  for (let k = 0; k < ops.length; k++) {
    const op = ops[k];
    if (op.kind === 'equal') {
      rows.push({
        kind: 'equal',
        leftNo: op.l + 1,
        rightNo: op.r + 1,
        left: leftLines[op.l],
        right: rightLines[op.r],
      });
      continue;
    }
    // Collect the whole run of deletes and inserts, then pair them up.
    const deletes: number[] = [];
    const inserts: number[] = [];
    while (k < ops.length && ops[k].kind !== 'equal') {
      if (ops[k].kind === 'delete') deletes.push(ops[k].l);
      else inserts.push(ops[k].r);
      k++;
    }
    k--;
    const pairCount = Math.min(deletes.length, inserts.length);
    for (let p = 0; p < pairCount; p++) {
      const segments = diffTokens(leftLines[deletes[p]], rightLines[inserts[p]], options);
      rows.push({
        kind: 'replace',
        leftNo: deletes[p] + 1,
        rightNo: inserts[p] + 1,
        left: leftLines[deletes[p]],
        right: rightLines[inserts[p]],
        leftSegments: segments.left,
        rightSegments: segments.right,
      });
    }
    for (let p = pairCount; p < deletes.length; p++)
      rows.push({ kind: 'delete', leftNo: deletes[p] + 1, rightNo: null, left: leftLines[deletes[p]], right: null });
    for (let p = pairCount; p < inserts.length; p++)
      rows.push({ kind: 'insert', leftNo: null, rightNo: inserts[p] + 1, left: null, right: rightLines[inserts[p]] });
  }

  for (let index = 0; index < suffix; index++) {
    const l = leftLines.length - suffix + index;
    const r = rightLines.length - suffix + index;
    rows.push({ kind: 'equal', leftNo: l + 1, rightNo: r + 1, left: leftLines[l], right: rightLines[r] });
  }

  const equalRows = rows.filter((row) => row.kind === 'equal').length;
  const replaceRows = rows.filter((row) => row.kind === 'replace').length;
  const insertRows = rows.filter((row) => row.kind === 'insert').length;
  const deleteRows = rows.filter((row) => row.kind === 'delete').length;
  let hunks = 0;
  let inHunk = false;
  for (const row of rows) {
    if (row.kind === 'equal') inHunk = false;
    else if (!inHunk) {
      hunks++;
      inHunk = true;
    }
  }

  return {
    rows,
    added: insertRows + replaceRows,
    removed: deleteRows + replaceRows,
    unchanged: equalRows,
    hunks,
    trimmed,
  };
}

/** Unified diff in the format git apply and patch read. */
export function toPatch(leftText: string, rightText: string, result: DiffResult, context = 3): string {
  const lines = ['--- original', '+++ changed'];
  const changedIndices = result.rows.map((row, index) => ({ row, index })).filter(({ row }) => row.kind !== 'equal');
  if (changedIndices.length === 0) {
    if (leftText === rightText) return lines.join('\n') + '\n';
    return lines.join('\n') + '\n';
  }

  // Group nearby changes so one hunk covers them, and keep `context` equal rows around each.
  const groups: [number, number][] = [];
  let start = changedIndices[0].index;
  let previous = start;
  for (const { index } of changedIndices.slice(1)) {
    if (index - previous > context * 2 + 1) {
      groups.push([start, previous]);
      start = index;
    }
    previous = index;
  }
  groups.push([start, previous]);

  for (const [first, last] of groups) {
    const from = Math.max(0, first - context);
    const to = Math.min(result.rows.length, last + context + 1);
    const slice = result.rows.slice(from, to);
    const leftLines = slice.filter((row) => row.leftNo !== null);
    const rightLines = slice.filter((row) => row.rightNo !== null);
    const leftStart = leftLines[0]?.leftNo ?? (from > 0 ? (result.rows[from - 1].leftNo ?? 0) : 0);
    const rightStart = rightLines[0]?.rightNo ?? (from > 0 ? (result.rows[from - 1].rightNo ?? 0) : 0);
    lines.push(`@@ -${leftStart},${leftLines.length} +${rightStart},${rightLines.length} @@`);
    for (const row of slice) {
      if (row.kind === 'equal') lines.push(` ${row.left ?? ''}`);
      else if (row.kind === 'replace') {
        lines.push(`-${row.left ?? ''}`);
        lines.push(`+${row.right ?? ''}`);
      } else if (row.kind === 'delete') lines.push(`-${row.left ?? ''}`);
      else lines.push(`+${row.right ?? ''}`);
    }
  }
  return lines.join('\n') + '\n';
}

/* ───────────── Syntax highlighting ───────────── */

export type Language = 'plain' | 'js' | 'python' | 'json' | 'css' | 'sql' | 'html';
export type TokenKind = 'plain' | 'comment' | 'string' | 'number' | 'keyword' | 'tag' | 'attr';

export interface CodeToken {
  text: string;
  kind: TokenKind;
}

const KEYWORDS: Record<Exclude<Language, 'plain' | 'json' | 'html' | 'css' | 'sql'>, Set<string>> = {
  js: new Set(
    'const let var function return if else for while do switch case break continue class extends new this typeof instanceof in of try catch finally throw async await import export from default null undefined true false yield delete void super static get set'.split(
      ' ',
    ),
  ),
  python: new Set(
    'def class return if elif else for while break continue import from as pass raise try except finally with lambda None True False and or not in is yield global nonlocal assert del async await match case'.split(
      ' ',
    ),
  ),
};

const SQL_KEYWORDS = new Set(
  'select from where and or not insert into values update set delete create table drop alter join left right inner outer on group by order having limit offset as distinct union all case when then else end null is in like'.split(
    ' ',
  ),
);

const CSS_KEYWORDS = new Set([
  'important',
  'inherit',
  'initial',
  'unset',
  'auto',
  'none',
  'block',
  'flex',
  'grid',
  'relative',
  'absolute',
]);

/** Detects a language from a filename extension or the first lines of the text. */
export function detectLanguage(text: string, filename?: string): Language {
  const ext = filename?.toLowerCase().match(/\.([a-z0-9]+)$/)?.[1];
  const byExt: Record<string, Language> = {
    js: 'js',
    mjs: 'js',
    cjs: 'js',
    jsx: 'js',
    ts: 'js',
    tsx: 'js',
    py: 'python',
    json: 'json',
    css: 'css',
    scss: 'css',
    sql: 'sql',
    html: 'html',
    htm: 'html',
    vue: 'html',
  };
  if (ext && byExt[ext]) return byExt[ext];
  const head = text.slice(0, 400).trim();
  if (!head) return 'plain';
  if (/^[[{][\s\S]*["'][\w-]+["']\s*:/.test(head)) return 'json';
  if (/<!doctype html|<html[\s>]|<div[\s>]|<body[\s>]/i.test(head)) return 'html';
  if (/^\s*(function|const|let|var|class|import|export)\b|=>/m.test(head)) return 'js';
  if (/^\s*(def|class)\s+\w+|^\s*(import|from)\s+\w+/m.test(head)) return 'python';
  if (/^\s*(select|insert|update|delete)\b[\s\S]*\b(from|into|set|where)\b/i.test(head)) return 'sql';
  if (/^[\s\S]*\{[^}]*:[^}]*;[^}]*\}/.test(head)) return 'css';
  return 'plain';
}

/**
 * Splits one line into syntax tokens. It is a light lexer, not a parser: it recognises
 * comments, quoted strings, numbers and keywords, which is enough to read a diff.
 */
export function tokenizeCode(line: string, language: Language): CodeToken[] {
  if (language === 'plain') return [{ text: line, kind: 'plain' }];
  const tokens: CodeToken[] = [];
  let index = 0;
  const push = (text: string, kind: TokenKind) => {
    if (!text) return;
    const last = tokens.at(-1);
    if (last && last.kind === kind) last.text += text;
    else tokens.push({ text, kind });
  };

  const lineComment = language === 'python' || language === 'sql' ? '--' : language === 'css' ? null : '//';
  while (index < line.length) {
    const rest = line.slice(index);

    if (lineComment && rest.startsWith(lineComment)) {
      push(rest, 'comment');
      break;
    }
    if (language === 'python' && rest.startsWith('#')) {
      push(rest, 'comment');
      break;
    }
    if (language === 'css' && rest.startsWith('/*')) {
      push(rest, 'comment');
      break;
    }

    if (language === 'json') {
      const key = rest.match(/^"(?:[^"\\]|\\.)*"(?=\s*:)/);
      if (key) {
        push(key[0], 'attr');
        index += key[0].length;
        continue;
      }
    }

    const quote = rest[0];
    if (quote === '"' || quote === "'" || (quote === '`' && language === 'js')) {
      const match = rest.match(
        quote === '`' ? /^`(?:\\[\s\S]|[^`\\])*`?/ : new RegExp(`^${quote}(?:\\\\[\\s\\S]|[^${quote}\\\\])*${quote}?`),
      );
      const text = match ? match[0] : quote;
      push(text, 'string');
      index += text.length;
      continue;
    }

    const number = rest.match(/^0x[\da-fA-F]+|^\d+(?:\.\d+)?(?:e[+-]?\d+)?/i);
    if (number) {
      push(number[0], 'number');
      index += number[0].length;
      continue;
    }

    if (language === 'html') {
      const tag = rest.match(/^<\/?[\w-]+|^>/);
      if (tag) {
        push(tag[0], 'tag');
        index += tag[0].length;
        continue;
      }
      const attr = rest.match(/^[\w-]+(?==)/);
      if (attr) {
        push(attr[0], 'attr');
        index += attr[0].length;
        continue;
      }
    }

    const word = rest.match(/^[A-Za-z_$][\w$]*/);
    if (word) {
      const value = word[0];
      const lower = value.toLowerCase();
      const isKeyword =
        language === 'sql'
          ? SQL_KEYWORDS.has(lower)
          : language === 'css'
            ? CSS_KEYWORDS.has(lower)
            : language === 'json'
              ? value === 'true' || value === 'false' || value === 'null'
              : (KEYWORDS[language as 'js' | 'python']?.has(value) ?? false);
      push(value, isKeyword ? 'keyword' : 'plain');
      index += value.length;
      continue;
    }

    push(rest[0], 'plain');
    index++;
  }
  return tokens;
}

export function formatStat(value: number): string {
  return value.toLocaleString('en-US');
}
