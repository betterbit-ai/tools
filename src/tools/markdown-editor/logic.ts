/**
 * Pure Markdown → HTML for the editor preview. No DOM, no Preact: the component only
 * assigns the returned string to innerHTML, so every escaping decision lives here and is
 * covered by logic.test.ts.
 *
 * Supported (GitHub-flavoured subset): ATX headings, paragraphs with soft line breaks,
 * bold/italic/strikethrough, inline code and fenced code, links, images, autolinks,
 * blockquotes, ordered and unordered lists with two levels of nesting, task list items,
 * pipe tables with alignment, and horizontal rules. Raw HTML is never passed through —
 * `<script>` is displayed as text.
 */

const escapes: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (char) => escapes[char]);
}

const SAFE_SCHEME = /^(?:https?:\/\/|mailto:|tel:)/i;
const RELATIVE_START = /^(?:[#/?]|\.{1,2}\/)/;

/**
 * Returns a URL that is safe to put in href/src, or null when the link would run script
 * (javascript:, data:, vbscript:) or use an unknown scheme. Control characters and spaces
 * are stripped before the scheme check so `java\nscript:` cannot slip through.
 */
export function safeUrl(raw: string): string | null {
  const url = raw.trim().replace(/[\u0000-\u0020\u007f]/g, '');
  if (!url) return null;
  if (SAFE_SCHEME.test(url) || RELATIVE_START.test(url)) return url;
  // A bare domain such as example.com/path is not a URL to a browser; leave it as text.
  if (!/^[a-z][a-z0-9+.-]*:/i.test(url)) return null;
  return null;
}

export interface MarkdownStats {
  words: number;
  characters: number;
  charactersNoSpaces: number;
  lines: number;
  /** Whole minutes at 200 words per minute, minimum 1 for any text. */
  readingMinutes: number;
}

const graphemeSeg = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
const wordSeg = new Intl.Segmenter(undefined, { granularity: 'word' });

export function statsOf(source: string): MarkdownStats {
  const normalized = source.normalize('NFC');
  let words = 0;
  for (const part of wordSeg.segment(normalized)) if (part.isWordLike) words++;
  let characters = 0;
  for (const _ of graphemeSeg.segment(normalized)) characters++;
  const charactersNoSpaces = characters - (normalized.match(/\s/g)?.length ?? 0);
  const lines = normalized === '' ? 0 : normalized.split('\n').length;
  return {
    words,
    characters,
    charactersNoSpaces,
    lines,
    readingMinutes: words === 0 ? 0 : Math.max(1, Math.round(words / 200)),
  };
}

/* Classes are Tailwind token utilities so the preview follows the site theme (light/dark). */

const HEADING_CLASS = [
  'mt-6 mb-3 font-semibold tracking-tight text-fg',
  'mt-6 mb-3 text-2xl font-semibold tracking-tight text-fg',
  'mt-6 mb-2 text-xl font-semibold tracking-tight text-fg',
  'mt-5 mb-2 text-lg font-semibold text-fg',
  'mt-4 mb-2 text-base font-semibold text-fg',
  'mt-4 mb-1 text-sm font-semibold text-fg',
  'mt-4 mb-1 text-sm font-semibold text-fg',
];

function heading(level: number, inner: string): string {
  const tag = `h${Math.min(6, Math.max(1, level))}`;
  return `<${tag} class="${HEADING_CLASS[level] ?? HEADING_CLASS[6]}">${inner}</${tag}>`;
}

/** Renders inline syntax. `text` is raw Markdown, never HTML. */
export function renderInline(text: string): string {
  let out = '';
  let i = 0;
  while (i < text.length) {
    const rest = text.slice(i);

    const code = rest.match(/^(`+)([\s\S]*?[^`])\1(?!`)/);
    if (code) {
      out += `<code class="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-[0.9em] text-fg">${escapeHtml(
        code[2].replace(/^ | $/g, ''),
      )}</code>`;
      i += code[0].length;
      continue;
    }

    const image = rest.match(/^!\[([^\]]*)\]\(\s*([^()\s]+)(?:\s+"([^"]*)")?\s*\)/);
    if (image) {
      const url = safeUrl(image[2]);
      if (url) {
        out += `<img src="${escapeHtml(url)}" alt="${escapeHtml(image[1])}"${
          image[3] ? ` title="${escapeHtml(image[3])}"` : ''
        } class="my-2 max-w-full rounded-md border border-line" loading="lazy" />`;
      } else {
        out += escapeHtml(image[0]);
      }
      i += image[0].length;
      continue;
    }

    const link = rest.match(/^\[([^\]]*)\]\(\s*([^()\s]+)(?:\s+"([^"]*)")?\s*\)/);
    if (link) {
      const url = safeUrl(link[2]);
      if (url) {
        out += `<a href="${escapeHtml(url)}"${link[3] ? ` title="${escapeHtml(link[3])}"` : ''} class="text-accent underline decoration-1 underline-offset-2" rel="noopener noreferrer nofollow" target="_blank">${renderInline(
          link[1],
        )}</a>`;
      } else {
        out += escapeHtml(link[0]);
      }
      i += link[0].length;
      continue;
    }

    const auto = rest.match(/^<((?:https?:\/\/|mailto:)[^>\s]+)>/);
    if (auto) {
      const url = safeUrl(auto[1]);
      if (url) {
        out += `<a href="${escapeHtml(url)}" class="text-accent underline decoration-1 underline-offset-2" rel="noopener noreferrer nofollow" target="_blank">${escapeHtml(
          auto[1],
        )}</a>`;
      } else {
        out += escapeHtml(auto[0]);
      }
      i += auto[0].length;
      continue;
    }

    const strong = rest.match(/^(\*\*|__)(?=\S)([\s\S]*?\S)\1/);
    if (strong) {
      out += `<strong class="font-semibold text-fg">${renderInline(strong[2])}</strong>`;
      i += strong[0].length;
      continue;
    }

    const strike = rest.match(/^~~(?=\S)([\s\S]*?\S)~~/);
    if (strike) {
      out += `<del class="text-muted">${renderInline(strike[1])}</del>`;
      i += strike[0].length;
      continue;
    }

    const em = rest.match(/^(\*|_)(?=\S)([\s\S]*?\S)\1/);
    if (em) {
      // CommonMark: an underscore cannot open or close emphasis inside a word, so
      // snake_case_name is not italicised while *or*does* work anywhere.
      const before = i > 0 ? text[i - 1] : '';
      const after = text[i + em[0].length] ?? '';
      const intraword = /[\p{L}\p{N}]/u;
      const blocked = em[1] === '_' && before !== '' && intraword.test(before) && before !== '_';
      const blockedClose = em[1] === '_' && after !== '' && intraword.test(after);
      if (blocked || blockedClose) {
        out += escapeHtml(em[1]);
        i += 1;
        continue;
      }
      out += `<em class="italic">${renderInline(em[2])}</em>`;
      i += em[0].length;
      continue;
    }

    const char = rest[0];
    if (char === '\n') {
      out += '<br />';
      i += 1;
      continue;
    }
    out += escapeHtml(char);
    i += 1;
  }
  return out;
}

const FENCE = /^(```+|~~~+)\s*([\w+-]*)\s*$/;
const HEADING = /^(#{1,6})\s+(.*?)(?:\s+#+)?\s*$/;
const HR = /^(?:-{3,}|\*{3,}|_{3,})\s*$/;
const BULLET = /^(\s*)([-*+])\s+(.*)$/;
const ORDERED = /^(\s*)(\d{1,9})[.)]\s+(.*)$/;
const QUOTE = /^\s{0,3}>\s?(.*)$/;
const TABLE_DIVIDER = /^\s*\|?\s*:?-{2,}:?\s*(?:\|\s*:?-{2,}:?\s*)+\|?\s*$/;

function alignmentFor(cell: string): string {
  const trimmed = cell.trim();
  if (trimmed.startsWith(':') && trimmed.endsWith(':')) return 'text-center';
  if (trimmed.endsWith(':')) return 'text-right';
  return 'text-left';
}

function splitRow(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  const cells: string[] = [];
  let current = '';
  for (let i = 0; i < trimmed.length; i++) {
    const char = trimmed[i];
    if (char === '\\' && trimmed[i + 1] === '|') {
      current += '|';
      i++;
      continue;
    }
    if (char === '|') {
      cells.push(current.trim());
      current = '';
      continue;
    }
    current += char;
  }
  cells.push(current.trim());
  return cells;
}

function isTableStart(lines: string[], index: number): boolean {
  return (
    lines[index].includes('|') &&
    index + 1 < lines.length &&
    TABLE_DIVIDER.test(lines[index + 1]) &&
    splitRow(lines[index]).length === splitRow(lines[index + 1]).length
  );
}

function renderTable(lines: string[], start: number): { html: string; next: number } {
  const head = splitRow(lines[start]);
  const aligns = splitRow(lines[start + 1]).map(alignmentFor);
  let index = start + 2;
  const body: string[][] = [];
  while (index < lines.length && lines[index].includes('|') && lines[index].trim() !== '') {
    body.push(splitRow(lines[index]));
    index++;
  }
  const headHtml = head
    .map(
      (cell, i) =>
        `<th class="${aligns[i] ?? 'text-left'} border-b border-line px-3 py-2 font-semibold text-fg">${renderInline(cell)}</th>`,
    )
    .join('');
  const bodyHtml = body
    .map(
      (row) =>
        `<tr>${row
          .map(
            (cell, i) =>
              `<td class="${aligns[i] ?? 'text-left'} border-b border-line px-3 py-2 align-top text-fg">${renderInline(cell)}</td>`,
          )
          .join('')}</tr>`,
    )
    .join('');
  return {
    html: `<div class="my-4 overflow-x-auto"><table class="w-full border-collapse text-left text-sm"><thead><tr>${headHtml}</tr></thead><tbody>${bodyHtml}</tbody></table></div>`,
    next: index,
  };
}

interface ListLine {
  indent: number;
  ordered: boolean;
  content: string;
}

function markerOf(line: string): ListLine | null {
  const bullet = line.match(BULLET);
  if (bullet) return { indent: bullet[1].replace(/\t/g, '  ').length, ordered: false, content: bullet[3] };
  const ordered = line.match(ORDERED);
  if (ordered) return { indent: ordered[1].replace(/\t/g, '  ').length, ordered: true, content: ordered[3] };
  return null;
}

function renderList(lines: string[], start: number): { html: string; next: number } {
  const first = markerOf(lines[start])!;
  const baseIndent = first.indent;
  const ordered = first.ordered;
  const items: string[] = [];
  let index = start;

  while (index < lines.length) {
    const marker = markerOf(lines[index]);
    if (!marker || marker.indent < baseIndent) break;
    if (marker.indent > baseIndent) {
      // Nested list belongs to the previous item.
      const nested = renderList(lines, index);
      if (items.length === 0) break;
      items[items.length - 1] += nested.html;
      index = nested.next;
      continue;
    }
    if (marker.ordered !== ordered) break;

    let content = marker.content;
    index++;
    // Continuation lines (indented further, not a new item) join the same item.
    while (
      index < lines.length &&
      lines[index].trim() !== '' &&
      !markerOf(lines[index]) &&
      !HEADING.test(lines[index])
    ) {
      if (!/^\s{2,}/.test(lines[index])) break;
      content += '\n' + lines[index].trim();
      index++;
    }

    const task = content.match(/^\[( |x|X)\]\s+([\s\S]*)$/);
    const inner = task
      ? `<span class="inline-flex items-baseline gap-2"><input type="checkbox" disabled${
          task[1].toLowerCase() === 'x' ? ' checked' : ''
        } class="mt-1 size-3.5 shrink-0 accent-[var(--accent)]" /><span${task[1].toLowerCase() === 'x' ? ' class="text-muted line-through"' : ''}>${renderInline(
          task[2],
        )}</span></span>`
      : renderInline(content);
    items.push(`<li class="my-1 pl-1">${inner}</li>`);
  }

  const tag = ordered ? 'ol' : 'ul';
  const shape = ordered ? 'list-decimal' : 'list-disc';
  return {
    html: `<${tag} class="my-3 ${shape} space-y-0.5 pl-6 text-fg marker:text-subtle">${items.join('')}</${tag}>`,
    next: index,
  };
}

const BLOCK_START = (line: string) =>
  FENCE.test(line) || HEADING.test(line) || HR.test(line) || QUOTE.test(line) || markerOf(line) !== null;

/** Renders a whole document. The result is safe to assign to innerHTML. */
export function renderMarkdown(source: string): string {
  const lines = source.replace(/\r\n?/g, '\n').split('\n');
  const out: string[] = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index];

    if (line.trim() === '') {
      index++;
      continue;
    }

    const fence = line.match(FENCE);
    if (fence) {
      const marker = fence[1][0];
      const body: string[] = [];
      index++;
      while (index < lines.length && !new RegExp(`^${marker}{3,}\\s*$`).test(lines[index])) {
        body.push(lines[index]);
        index++;
      }
      index++; // closing fence (or end of document)
      const language = fence[2] ? ` data-language="${escapeHtml(fence[2])}"` : '';
      out.push(
        `<pre${language} class="my-4 overflow-x-auto rounded-lg border border-line bg-surface-2 p-3 text-sm leading-6"><code class="font-mono text-fg">${escapeHtml(
          body.join('\n'),
        )}</code></pre>`,
      );
      continue;
    }

    const headingMatch = line.match(HEADING);
    if (headingMatch) {
      out.push(heading(headingMatch[1].length, renderInline(headingMatch[2])));
      index++;
      continue;
    }

    if (HR.test(line)) {
      out.push('<hr class="my-6 border-line" />');
      index++;
      continue;
    }

    if (QUOTE.test(line)) {
      const quote: string[] = [];
      while (index < lines.length && QUOTE.test(lines[index])) {
        quote.push(lines[index].match(QUOTE)![1]);
        index++;
      }
      out.push(
        `<blockquote class="my-3 border-l-2 border-line-strong pl-4 text-muted">${renderBlocks(quote)}</blockquote>`,
      );
      continue;
    }

    if (isTableStart(lines, index)) {
      const table = renderTable(lines, index);
      out.push(table.html);
      index = table.next;
      continue;
    }

    if (markerOf(line)) {
      const list = renderList(lines, index);
      out.push(list.html);
      index = list.next;
      continue;
    }

    // Paragraph: everything up to a blank line or the next block.
    const paragraph: string[] = [line];
    index++;
    while (
      index < lines.length &&
      lines[index].trim() !== '' &&
      !BLOCK_START(lines[index]) &&
      !isTableStart(lines, index)
    ) {
      paragraph.push(lines[index]);
      index++;
    }
    out.push(`<p class="my-3 leading-7 text-fg">${renderInline(paragraph.join('\n'))}</p>`);
  }

  return out.join('\n');
}

/** Quote contents are re-parsed as blocks (a quote can hold lists or paragraphs). */
function renderBlocks(lines: string[]): string {
  return renderMarkdown(lines.join('\n'));
}
