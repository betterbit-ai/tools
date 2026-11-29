import { useEffect, useMemo, useState } from 'preact/hooks';
import {
  Button,
  CopyButton,
  Field,
  FieldGroup,
  Notice,
  Panel,
  Segmented,
  Select,
  Stat,
  Textarea,
  Toggle,
} from '../../components/ui';
import { downloadBlob, safeStorage } from '../../lib/browser';
import type { ToolProps } from '../types';
import type { UI } from './content';
import {
  DEFAULT_OPTIONS,
  type DiffOptions,
  type DiffRow,
  type Language,
  type Segment,
  detectLanguage,
  diffText,
  toPatch,
  tokenizeCode,
} from './logic';

const LEFT_KEY = 'tools:diff-checker-code:left';
const RIGHT_KEY = 'tools:diff-checker-code:right';
const OPTIONS_KEY = 'tools:diff-checker-code:options';

const SAMPLE_LEFT = `function total(items) {
  let sum = 0;
  for (const item of items) {
    sum += item.price;
  }
  return sum;
}`;

const SAMPLE_RIGHT = `function total(items, taxRate = 0.1) {
  let sum = 0;
  for (const item of items) {
    sum += item.price * item.qty;
  }
  return Math.round(sum * (1 + taxRate));
}`;

type View = 'split' | 'unified';

const TOKEN_CLASS: Record<string, string> = {
  plain: 'text-fg',
  comment: 'text-subtle italic',
  string: 'text-success',
  number: 'text-warning',
  keyword: 'font-semibold text-accent',
  tag: 'text-accent',
  attr: 'text-warning',
};

function Code({ text, language }: { text: string; language: Language }) {
  return (
    <>
      {tokenizeCode(text, language).map((token, index) => (
        <span key={index} class={TOKEN_CLASS[token.kind] ?? 'text-fg'}>
          {token.text}
        </span>
      ))}
    </>
  );
}

function Segments({ segments, language, tone }: { segments: Segment[]; language: Language; tone: 'add' | 'del' }) {
  return (
    <>
      {segments.map((segment, index) =>
        segment.changed ? (
          <span
            key={index}
            class={
              tone === 'add'
                ? 'rounded-sm bg-success-soft underline decoration-success decoration-2 underline-offset-2'
                : 'rounded-sm bg-danger-soft underline decoration-danger decoration-2 underline-offset-2'
            }
          >
            <Code text={segment.text || ' '} language={language} />
          </span>
        ) : (
          <Code key={index} text={segment.text} language={language} />
        ),
      )}
    </>
  );
}

export default function DiffCheckerCode({ ui }: ToolProps<UI>) {
  const [left, setLeft] = useState('');
  const [right, setRight] = useState('');
  const [options, setOptions] = useState<DiffOptions>(DEFAULT_OPTIONS);
  const [view, setView] = useState<View>('split');
  const [languageChoice, setLanguageChoice] = useState<'auto' | Language>('auto');
  const [saveFailed, setSaveFailed] = useState(false);

  useEffect(() => {
    setLeft(safeStorage.get(LEFT_KEY) ?? SAMPLE_LEFT);
    setRight(safeStorage.get(RIGHT_KEY) ?? SAMPLE_RIGHT);
    const stored = safeStorage.get(OPTIONS_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored) as Partial<DiffOptions>;
        setOptions({
          whitespace: parsed.whitespace === 'all' || parsed.whitespace === 'trailing' ? parsed.whitespace : 'none',
          ignoreCase: !!parsed.ignoreCase,
          ignoreBlankLines: !!parsed.ignoreBlankLines,
        });
      } catch {
        /* keep the defaults */
      }
    }
  }, []);

  useEffect(() => {
    const id = setTimeout(() => {
      setSaveFailed(!safeStorage.trySet(LEFT_KEY, left) || !safeStorage.trySet(RIGHT_KEY, right));
    }, 500);
    return () => clearTimeout(id);
  }, [left, right]);

  useEffect(() => {
    safeStorage.set(OPTIONS_KEY, JSON.stringify(options));
  }, [options]);

  // Debounce the comparison itself: typing should not recompute a 2,000-line diff per key.
  const [deferred, setDeferred] = useState({ left: '', right: '' });
  useEffect(() => {
    const id = setTimeout(() => setDeferred({ left, right }), 220);
    return () => clearTimeout(id);
  }, [left, right]);

  const language: Language =
    languageChoice === 'auto' ? detectLanguage(deferred.left || deferred.right) : languageChoice;
  const result = useMemo(() => diffText(deferred.left, deferred.right, options), [deferred, options]);
  // "Identical" means no differences survive the current ignore options, not byte equality.
  const identical = (deferred.left !== '' || deferred.right !== '') && result.added === 0 && result.removed === 0;
  const patch = useMemo(() => toPatch(deferred.left, deferred.right, result), [deferred, result]);

  const rowClass = (row: DiffRow) => {
    if (row.kind === 'insert') return 'bg-success-soft';
    if (row.kind === 'delete') return 'bg-danger-soft';
    if (row.kind === 'replace') return '';
    return '';
  };

  return (
    <Panel>
      <div class="flex flex-col gap-5">
        <div class="grid gap-3 lg:grid-cols-2">
          <Field label={ui.leftLabel}>
            <Textarea
              id="dc-left"
              value={left}
              onInput={(e) => setLeft((e.currentTarget as HTMLTextAreaElement).value)}
              placeholder={ui.leftPlaceholder}
              spellcheck={false}
              class="min-h-40 font-mono text-sm leading-6"
            />
          </Field>
          <Field label={ui.rightLabel}>
            <Textarea
              id="dc-right"
              value={right}
              onInput={(e) => setRight((e.currentTarget as HTMLTextAreaElement).value)}
              placeholder={ui.rightPlaceholder}
              spellcheck={false}
              class="min-h-40 font-mono text-sm leading-6"
            />
          </Field>
        </div>

        <div class="flex flex-wrap items-end justify-between gap-3">
          <div class="flex flex-wrap items-end gap-3">
            <FieldGroup label={ui.whitespaceLabel}>
              <Segmented
                value={options.whitespace}
                onValue={(v) => setOptions({ ...options, whitespace: v })}
                label={ui.whitespaceLabel}
                options={[
                  { value: 'none' as const, label: ui.wsNone },
                  { value: 'trailing' as const, label: ui.wsTrailing },
                  { value: 'all' as const, label: ui.wsAll },
                ]}
              />
            </FieldGroup>
            <FieldGroup label={ui.viewLabel}>
              <Segmented
                value={view}
                onValue={(v) => setView(v)}
                label={ui.viewLabel}
                options={[
                  { value: 'split' as View, label: ui.viewSplit },
                  { value: 'unified' as View, label: ui.viewUnified },
                ]}
              />
            </FieldGroup>
            <Field label={ui.languageLabel}>
              <Select
                id="dc-language"
                value={languageChoice}
                onValue={(v) => setLanguageChoice(v as 'auto' | Language)}
                options={[
                  { value: 'auto', label: ui.langAuto },
                  { value: 'plain', label: ui.langPlain },
                  { value: 'js', label: ui.langJs },
                  { value: 'python', label: ui.langPython },
                  { value: 'json', label: ui.langJson },
                  { value: 'css', label: ui.langCss },
                  { value: 'sql', label: ui.langSql },
                  { value: 'html', label: ui.langHtml },
                ]}
              />
            </Field>
          </div>
          <div class="flex flex-wrap items-center gap-3 pb-1">
            <Toggle
              checked={options.ignoreCase}
              onChecked={(v) => setOptions({ ...options, ignoreCase: v })}
              label={ui.ignoreCase}
            />
            <Toggle
              checked={options.ignoreBlankLines}
              onChecked={(v) => setOptions({ ...options, ignoreBlankLines: v })}
              label={ui.ignoreBlank}
            />
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              setLeft(right);
              setRight(left);
            }}
          >
            {ui.swap}
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              setLeft(SAMPLE_LEFT);
              setRight(SAMPLE_RIGHT);
            }}
          >
            {ui.sample}
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              setLeft('');
              setRight('');
            }}
          >
            {ui.clear}
          </Button>
          <CopyButton text={patch} label={ui.copyPatch} copiedLabel={ui.copied} />
          <Button
            size="sm"
            variant="secondary"
            onClick={() => downloadBlob(new Blob([patch], { type: 'text/x-diff;charset=utf-8' }), 'changes.patch')}
          >
            {ui.downloadPatch}
          </Button>
        </div>

        <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat label={ui.statsAdded} value={result.added} />
          <Stat label={ui.statsRemoved} value={result.removed} />
          <Stat label={ui.statsUnchanged} value={result.unchanged} />
          <Stat label={ui.statsHunks} value={result.hunks} />
        </div>

        {result.trimmed ? <Notice tone="info">{ui.trimmed}</Notice> : null}
        {identical ? (
          <Notice tone="info">{ui.identical}</Notice>
        ) : result.rows.length === 0 ? (
          <Notice tone="info">{ui.emptyHint}</Notice>
        ) : view === 'split' ? (
          <div class="overflow-x-auto rounded-md border border-line">
            <table class="w-full table-fixed border-collapse font-mono text-xs leading-5">
              <thead class="text-[11px] text-muted">
                <tr>
                  <th class="w-10 border-b border-line py-1 text-right font-medium">{ui.leftNoLabel}</th>
                  <th class="border-b border-line py-1 pl-2 text-left font-medium">{ui.leftLabel}</th>
                  <th class="w-10 border-b border-line py-1 text-right font-medium">{ui.rightNoLabel}</th>
                  <th class="border-b border-line py-1 pl-2 text-left font-medium">{ui.rightLabel}</th>
                </tr>
              </thead>
              <tbody id="dc-rows">
                {result.rows.map((row, index) => (
                  <tr class={rowClass(row)}>
                    <td class="tabular w-10 border-t border-line pr-1 text-right align-top text-subtle select-none">
                      {row.leftNo ?? ''}
                    </td>
                    <td class="break-all border-t border-line pl-2 align-top whitespace-pre-wrap">
                      {row.kind === 'replace' && row.leftSegments ? (
                        <Segments segments={row.leftSegments} language={language} tone="del" />
                      ) : row.left !== null ? (
                        <Code text={row.left || ' '} language={language} />
                      ) : null}
                    </td>
                    <td class="tabular w-10 border-t border-line pr-1 text-right align-top text-subtle select-none">
                      {row.rightNo ?? ''}
                    </td>
                    <td class="break-all border-t border-line pl-2 align-top whitespace-pre-wrap">
                      {row.kind === 'replace' && row.rightSegments ? (
                        <Segments segments={row.rightSegments} language={language} tone="add" />
                      ) : row.right !== null ? (
                        <Code text={row.right || ' '} language={language} />
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div class="overflow-x-auto rounded-md border border-line">
            <table class="w-full border-collapse font-mono text-xs leading-5">
              <tbody id="dc-rows">
                {result.rows.map((row, index) => (
                  <tr class={rowClass(row)}>
                    <td class="tabular w-6 border-t border-line text-center align-top text-subtle select-none">
                      {row.kind === 'insert' || row.kind === 'replace' ? '+' : row.kind === 'delete' ? '−' : ' '}
                    </td>
                    <td class="tabular w-10 border-t border-line pr-2 text-right align-top text-subtle select-none">
                      {row.leftNo ?? row.rightNo ?? ''}
                    </td>
                    <td class="break-all border-t border-line pl-2 align-top whitespace-pre-wrap">
                      {row.kind === 'insert' ? (
                        <Code text={row.right || ' '} language={language} />
                      ) : row.kind === 'delete' ? (
                        <Code text={row.left || ' '} language={language} />
                      ) : row.kind === 'replace' && row.leftSegments && row.rightSegments ? (
                        <DelAdd left={row.leftSegments} right={row.rightSegments} language={language} />
                      ) : (
                        <Code text={row.left ?? ' '} language={language} />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div class="flex flex-wrap gap-3 text-xs text-muted">
          <span class="inline-flex items-center gap-1.5">
            <span class="inline-block size-3 rounded-sm bg-success-soft" /> {ui.legendAdded}
          </span>
          <span class="inline-flex items-center gap-1.5">
            <span class="inline-block size-3 rounded-sm bg-danger-soft" /> {ui.legendRemoved}
          </span>
          <span>{ui.legendHint}</span>
        </div>

        <p class="text-xs text-subtle">{saveFailed ? ui.notSaved : ui.autosaved}</p>
      </div>
    </Panel>
  );
}

/** Unified view of one changed line: the old line, then the new line, marked with − and +. */
function DelAdd({ left, right, language }: { left: Segment[]; right: Segment[]; language: Language }) {
  return (
    <>
      <span class="block whitespace-pre-wrap">
        <span class="mr-2 text-danger select-none">−</span>
        <Segments segments={left} language={language} tone="del" />
      </span>
      <span class="block whitespace-pre-wrap">
        <span class="mr-2 text-success select-none">+</span>
        <Segments segments={right} language={language} tone="add" />
      </span>
    </>
  );
}
