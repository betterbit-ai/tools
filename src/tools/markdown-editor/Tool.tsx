import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { Button, CopyButton, Field, FieldGroup, Notice, Panel, Segmented, Stat, Textarea } from '../../components/ui';
import { downloadBlob, safeStorage } from '../../lib/browser';
import type { ToolProps } from '../types';
import type { UI } from './content';
import { renderMarkdown, statsOf } from './logic';

const DRAFT_KEY = 'tools:markdown-editor:draft';
const VIEW_KEY = 'tools:markdown-editor:view';
type View = 'split' | 'write' | 'preview';

const SAMPLE_EN = `# Release notes

A **small** editor that keeps your draft in this browser.

## What changed

- Tables, task lists and fenced code
- [Links](https://example.com) open in a new tab
- Press *Ctrl/⌘ + B* for bold

| Item | Status |
| --- | :---: |
| Preview | done |
| Export | done |

- [x] Write the draft
- [ ] Paste the HTML into the site
`;

const SAMPLE_KO = `# 릴리스 노트

초안을 이 브라우저에 보관하는 **작은** 에디터입니다.

## 바뀐 것

- 표, 할 일 목록, 코드 블록
- [링크](https://example.com)는 새 탭에서 열립니다
- *Ctrl/⌘ + B*로 굵게

| 항목 | 상태 |
| --- | :---: |
| 미리보기 | 완료 |
| 내보내기 | 완료 |

- [x] 초안 쓰기
- [ ] 사이트에 HTML 붙여넣기
`;

export default function MarkdownEditor({ locale, ui }: ToolProps<UI>) {
  const sample = locale === 'ko' ? SAMPLE_KO : SAMPLE_EN;
  const [source, setSource] = useState('');
  const [view, setView] = useState<View>('split');
  const [saveFailed, setSaveFailed] = useState(false);
  const editorBox = useRef<HTMLDivElement | null>(null);
  const editor = {
    get current() {
      return editorBox.current?.querySelector('textarea') ?? null;
    },
  };

  useEffect(() => {
    setSource(safeStorage.get(DRAFT_KEY) ?? sample);
    const stored = safeStorage.get(VIEW_KEY);
    if (stored === 'split' || stored === 'write' || stored === 'preview') setView(stored);
  }, [sample]);

  useEffect(() => {
    const id = setTimeout(() => {
      if (!source) {
        safeStorage.remove(DRAFT_KEY);
        setSaveFailed(false);
        return;
      }
      setSaveFailed(!safeStorage.trySet(DRAFT_KEY, source));
    }, 400);
    return () => clearTimeout(id);
  }, [source]);

  useEffect(() => safeStorage.set(VIEW_KEY, view), [view]);

  const html = useMemo(() => renderMarkdown(source), [source]);
  const stats = useMemo(() => statsOf(source), [source]);

  /** Wrap the selection (or insert a placeholder) and keep the text selected. */
  const wrap = (before: string, after: string, placeholder: string) => {
    const el = editor.current;
    if (!el) return;
    const start = el.selectionStart ?? source.length;
    const end = el.selectionEnd ?? start;
    const selected = source.slice(start, end) || placeholder;
    const next = source.slice(0, start) + before + selected + after + source.slice(end);
    setSource(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + before.length, start + before.length + selected.length);
    });
  };

  /** Put a marker at the start of every selected line (lists, quotes, headings). */
  const prefixLines = (prefix: string) => {
    const el = editor.current;
    if (!el) return;
    const start = el.selectionStart ?? 0;
    const end = el.selectionEnd ?? start;
    const lineStart = source.lastIndexOf('\n', start - 1) + 1;
    const block = source.slice(lineStart, end) || ui.placeholder;
    const nextBlock = block
      .split('\n')
      .map((line) => (line.startsWith(prefix) ? line : prefix + line))
      .join('\n');
    const next = source.slice(0, lineStart) + nextBlock + source.slice(end);
    setSource(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(lineStart, lineStart + nextBlock.length);
    });
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const mod = event.metaKey || event.ctrlKey;
    if (!mod) return;
    const key = event.key.toLowerCase();
    if (key === 'b') {
      event.preventDefault();
      wrap('**', '**', ui.boldPlaceholder);
    } else if (key === 'i') {
      event.preventDefault();
      wrap('*', '*', ui.italicPlaceholder);
    } else if (key === 'k') {
      event.preventDefault();
      wrap('[', '](https://example.com)', ui.linkPlaceholder);
    }
  };

  const download = () => {
    downloadBlob(new Blob([source], { type: 'text/markdown;charset=utf-8' }), 'document.md');
  };

  return (
    <Panel>
      <div class="flex flex-col gap-5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap items-center gap-1.5" role="group" aria-label={ui.toolbarLabel}>
            <Button size="sm" variant="ghost" onClick={() => prefixLines('## ')} aria-label={ui.toolbarH2}>
              H2
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => wrap('**', '**', ui.boldPlaceholder)}
              aria-label={ui.toolbarBold}
            >
              <span class="font-bold">B</span>
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => wrap('*', '*', ui.italicPlaceholder)}
              aria-label={ui.toolbarItalic}
            >
              <span class="italic">I</span>
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => wrap('[', '](https://example.com)', ui.linkPlaceholder)}
              aria-label={ui.toolbarLink}
            >
              {ui.toolbarLink}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => wrap('`', '`', 'code')} aria-label={ui.toolbarCode}>
              <span class="font-mono">{'<>'}</span>
            </Button>
            <Button size="sm" variant="ghost" onClick={() => prefixLines('- ')} aria-label={ui.toolbarList}>
              {ui.toolbarList}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => prefixLines('> ')} aria-label={ui.toolbarQuote}>
              {ui.toolbarQuote}
            </Button>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <Button size="sm" variant="secondary" onClick={() => setSource(sample)}>
              {ui.sample}
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                setSource('');
                safeStorage.remove(DRAFT_KEY);
              }}
            >
              {ui.clear}
            </Button>
          </div>
        </div>

        <FieldGroup label={ui.viewLabel} class="lg:hidden">
          <Segmented
            value={view}
            onValue={(v) => setView(v)}
            label={ui.viewLabel}
            options={[
              { value: 'write' as View, label: ui.viewWrite },
              { value: 'split' as View, label: ui.viewSplit },
              { value: 'preview' as View, label: ui.viewPreview },
            ]}
          />
        </FieldGroup>

        <div class={`grid gap-4 ${view === 'split' ? 'lg:grid-cols-2' : ''}`}>
          <Field label={ui.editorLabel} class={view === 'preview' ? 'hidden' : 'block'}>
            <div ref={editorBox}>
              <Textarea
                id="md-source"
                value={source}
                onInput={(e) => setSource((e.currentTarget as HTMLTextAreaElement).value)}
                onKeyDown={onKeyDown}
                placeholder={ui.placeholder}
                spellcheck={false}
                class="min-h-[22rem] font-mono text-sm leading-6"
                aria-describedby="md-hint"
              />
            </div>
          </Field>

          <div class={view === 'write' ? 'hidden' : 'block'}>
            <div class="mb-1.5 flex items-center justify-between gap-2">
              <span class="text-sm font-medium text-fg">{ui.previewLabel}</span>
              <span class="text-xs text-subtle">{html ? ui.previewLive : ''}</span>
            </div>
            <div
              id="md-preview"
              role="region"
              aria-label={ui.previewLabel}
              class="min-h-[22rem] break-words rounded-md border border-line bg-surface p-4"
              dangerouslySetInnerHTML={{ __html: html }}
            />
            {!html ? <Notice tone="info">{ui.emptyPreview}</Notice> : null}
          </div>
        </div>

        <div id="md-hint" class="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat label={ui.statsWords} value={stats.words.toLocaleString()} />
          <Stat label={ui.statsChars} value={stats.characters.toLocaleString()} />
          <Stat label={ui.statsLines} value={stats.lines.toLocaleString()} />
          <Stat label={ui.statsReading} value={ui.minutes.replace('{n}', String(stats.readingMinutes))} />
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <CopyButton text={html} label={ui.copyHtml} copiedLabel={ui.copied} />
          <Button size="sm" variant="secondary" onClick={download}>
            {ui.downloadMd}
          </Button>
          <span class="text-xs text-subtle">{ui.htmlNote}</span>
        </div>

        <p class="text-xs text-subtle">{saveFailed ? ui.notSaved : ui.autosaved}</p>
      </div>
    </Panel>
  );
}
