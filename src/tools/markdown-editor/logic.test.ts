import { describe, expect, it } from 'vitest';
import { escapeHtml, renderInline, renderMarkdown, safeUrl, statsOf } from './logic';

describe('escapeHtml / safeUrl', () => {
  it('escapes every HTML metacharacter', () => {
    expect(escapeHtml(`<a href="x">'&'</a>`)).toBe('&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;');
  });

  it('accepts http, https, mailto, tel, relative and anchors', () => {
    expect(safeUrl('https://example.com/a?b=1')).toBe('https://example.com/a?b=1');
    expect(safeUrl('http://example.com')).toBe('http://example.com');
    expect(safeUrl('mailto:hi@example.com')).toBe('mailto:hi@example.com');
    expect(safeUrl('tel:+821012345678')).toBe('tel:+821012345678');
    expect(safeUrl('/docs/page')).toBe('/docs/page');
    expect(safeUrl('#section')).toBe('#section');
    expect(safeUrl('./file.md')).toBe('./file.md');
  });

  it('refuses javascript:, data: and obfuscated schemes', () => {
    expect(safeUrl('javascript:alert(1)')).toBeNull();
    expect(safeUrl('JavaScript:alert(1)')).toBeNull();
    expect(safeUrl('java\nscript:alert(1)')).toBeNull();
    expect(safeUrl('  javascript:alert(1)')).toBeNull();
    expect(safeUrl('data:text/html,<script>alert(1)</script>')).toBeNull();
    expect(safeUrl('vbscript:msgbox(1)')).toBeNull();
    expect(safeUrl('example.com/no-scheme')).toBeNull();
    expect(safeUrl('')).toBeNull();
  });
});

describe('renderInline', () => {
  it('renders bold, italic, bold-italic, strike and inline code', () => {
    const html = renderInline('**bold** *italic* ***both*** ~~gone~~ `a < b`');
    expect(html).toContain('<strong');
    expect(html).toContain('<em');
    expect(html).toContain('<del');
    expect(html).toContain('<code');
    expect(html).toContain('a &lt; b');
  });

  it('does not italicise words with underscores inside them', () => {
    expect(renderInline('snake_case_name')).toBe('snake_case_name');
  });

  it('renders links with rel and target, and escapes the label', () => {
    const html = renderInline('[<b>docs</b>](https://example.com/docs "Docs")');
    expect(html).toContain('href="https://example.com/docs"');
    expect(html).toContain('title="Docs"');
    expect(html).toContain('&lt;b&gt;docs&lt;/b&gt;');
    expect(html).toContain('rel="noopener noreferrer nofollow"');
  });

  it('prints a javascript: link as text instead of an anchor', () => {
    const html = renderInline('[click](javascript:alert(1))');
    expect(html).not.toContain('<a ');
    expect(html).toContain('javascript:alert(1)');
  });

  it('renders images and refuses unsafe ones', () => {
    expect(renderInline('![cat](https://example.com/cat.png)')).toContain('src="https://example.com/cat.png"');
    expect(renderInline('![x](javascript:alert(1))')).not.toContain('<img');
  });

  it('renders autolinks', () => {
    expect(renderInline('<https://example.com>')).toContain('href="https://example.com"');
    expect(renderInline('<hi@example.com>')).toBe('&lt;hi@example.com&gt;');
  });

  it('turns a soft line break into <br />', () => {
    expect(renderInline('one\ntwo')).toBe('one<br />two');
  });

  it('escapes raw HTML instead of passing it through', () => {
    const html = renderInline('<script>alert(1)</script>');
    expect(html).toBe('&lt;script&gt;alert(1)&lt;/script&gt;');
  });

  it('keeps Korean, emoji and combining marks intact', () => {
    expect(renderInline('한글 **강조** 👍🏽')).toContain('한글');
    expect(renderInline('한글 **강조** 👍🏽')).toContain('👍🏽');
  });

  it('does not format inside code spans', () => {
    expect(renderInline('`**not bold**`')).toBe(
      '<code class="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-[0.9em] text-fg">**not bold**</code>',
    );
  });
});

describe('renderMarkdown blocks', () => {
  it('renders headings by level', () => {
    const html = renderMarkdown('# One\n\n### Three\n\n###### Six');
    expect(html).toContain('<h1');
    expect(html).toContain('<h3');
    expect(html).toContain('<h6');
  });

  it('renders paragraphs and skips blank lines', () => {
    expect(renderMarkdown('first\n\n\nsecond')).toMatch(/<p[^>]*>first<\/p>\s*<p[^>]*>second<\/p>/);
  });

  it('renders fenced code without formatting or HTML leaks', () => {
    const html = renderMarkdown('```js\nconst a = "<b>";\n**not bold**\n```');
    expect(html).toContain('<pre');
    expect(html).toContain('data-language="js"');
    expect(html).toContain('&quot;&lt;b&gt;&quot;');
    expect(html).toContain('**not bold**');
    expect(html).not.toContain('<b>');
  });

  it('closes an unterminated fence at the end of the document', () => {
    expect(renderMarkdown('```\ncode')).toContain('<code');
  });

  it('renders blockquotes, including a list inside', () => {
    const html = renderMarkdown('> note\n> - a\n> - b');
    expect(html).toContain('<blockquote');
    expect(html).toContain('<li');
  });

  it('renders unordered and ordered lists', () => {
    const bullets = renderMarkdown('- one\n- two\n  - nested');
    expect(bullets).toContain('list-disc');
    expect(bullets.match(/<ul/g)?.length).toBe(2);
    const ordered = renderMarkdown('1. first\n2. second');
    expect(ordered).toContain('list-decimal');
    expect(ordered.match(/<li/g)?.length).toBe(2);
  });

  it('renders task list items as disabled checkboxes', () => {
    const html = renderMarkdown('- [ ] todo\n- [x] done');
    expect(html).toContain('type="checkbox"');
    expect(html).toContain('disabled');
    expect(html).toContain('checked');
    expect(html).toContain('line-through');
  });

  it('renders a table with alignment', () => {
    const html = renderMarkdown('| a | b | c |\n| --- | :---: | ---: |\n| 1 | 2 | 3 |');
    expect(html).toContain('<table');
    expect(html).toContain('text-center');
    expect(html).toContain('text-right');
    expect(html).toContain('<td');
  });

  it('does not treat a lone pipe line as a table', () => {
    expect(renderMarkdown('a | b')).not.toContain('<table');
  });

  it('renders a horizontal rule', () => {
    expect(renderMarkdown('a\n\n---\n\nb')).toContain('<hr');
  });

  it('keeps a list item that wraps onto a continuation line', () => {
    const html = renderMarkdown('- first line\n  second line\n- next');
    expect(html).toContain('second line');
    expect(html.match(/<li/g)?.length).toBe(2);
  });

  it('renders nothing for empty input', () => {
    expect(renderMarkdown('')).toBe('');
    expect(renderMarkdown('   \n\n  ')).toBe('');
  });

  it('never emits a script tag from user text', () => {
    const html = renderMarkdown('<script>alert(1)</script>\n\n<img src=x onerror=alert(1)>');
    expect(html).not.toContain('<script');
    expect(html).toContain('&lt;script&gt;');
    // The img tag is shown as text; no attribute survives into the DOM.
    expect(html).not.toContain('<img');
    expect(html).toContain('&lt;img src=x onerror=alert(1)&gt;');
  });

  it('does not throw on pathological input', () => {
    const nasty = ['**'.repeat(200), '|'.repeat(50), '-'.repeat(50), '`'.repeat(20), '[a](b'.repeat(30)];
    for (const input of nasty) expect(() => renderMarkdown(input)).not.toThrow();
  });
});

describe('statsOf', () => {
  it('counts words, characters, lines and reading time', () => {
    const stats = statsOf('# Title\n\nHello world.');
    expect(stats.words).toBe(3);
    expect(stats.characters).toBe(21);
    expect(stats.lines).toBe(3);
    expect(stats.readingMinutes).toBe(1);
  });

  it('counts Hangul and emoji as one character each', () => {
    const stats = statsOf('한글 👍🏽');
    expect(stats.characters).toBe(4); // 한, 글, space, emoji
    expect(stats.charactersNoSpaces).toBe(3);
  });

  it('returns zeros for empty text', () => {
    expect(statsOf('')).toEqual({ words: 0, characters: 0, charactersNoSpaces: 0, lines: 0, readingMinutes: 0 });
  });

  it('rounds long text to whole minutes', () => {
    const stats = statsOf(Array.from({ length: 1000 }, () => 'word').join(' '));
    expect(stats.words).toBe(1000);
    expect(stats.readingMinutes).toBe(5);
  });
});
