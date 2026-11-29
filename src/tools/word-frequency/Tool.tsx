import { useEffect, useMemo, useState } from 'preact/hooks';
import {
  Button,
  CopyButton,
  Field,
  FieldGroup,
  Notice,
  Panel,
  Segmented,
  Stat,
  TextInput,
  Textarea,
  Toggle,
} from '../../components/ui';
import { downloadBlob, safeStorage } from '../../lib/browser';
import type { ToolProps } from '../types';
import type { UI } from './content';
import { DEFAULT_OPTIONS, DEFAULT_STOPWORDS, type CountOptions, countWords, formatShare, toCsv } from './logic';

const TEXT_KEY = 'tools:word-frequency:text';
const OPTIONS_KEY = 'tools:word-frequency:options';
const STOPWORDS_KEY = 'tools:word-frequency:stopwords';
/** Roughly 300 KB of Hangul; beyond this the browser work is not worth the wait. */
const MAX_CHARS = 200_000;

const TOP_CHOICES = ['10', '25', '50', '100'] as const;

export default function WordFrequency({ locale, ui }: ToolProps<UI>) {
  const [text, setText] = useState('');
  const [options, setOptions] = useState<CountOptions>(DEFAULT_OPTIONS);
  const [top, setTop] = useState<(typeof TOP_CHOICES)[number]>('25');
  const [stopwordsOn, setStopwordsOn] = useState(true);
  const [stopwords, setStopwords] = useState('');
  const [saveFailed, setSaveFailed] = useState(false);

  useEffect(() => {
    const storedText = safeStorage.get(TEXT_KEY);
    if (storedText) setText(storedText);
    const storedOptions = safeStorage.get(OPTIONS_KEY);
    if (storedOptions) {
      try {
        const parsed = JSON.parse(storedOptions) as Partial<CountOptions> & { top?: string };
        if (typeof parsed.ignoreCase === 'boolean') {
          setOptions({
            ignoreCase: parsed.ignoreCase,
            includeNumbers: parsed.includeNumbers ?? DEFAULT_OPTIONS.includeNumbers,
            stripParticles: parsed.stripParticles ?? DEFAULT_OPTIONS.stripParticles,
            minLength: Number.isFinite(parsed.minLength) ? (parsed.minLength as number) : DEFAULT_OPTIONS.minLength,
          });
        }
        if (parsed.top && (TOP_CHOICES as readonly string[]).includes(parsed.top)) {
          setTop(parsed.top as (typeof TOP_CHOICES)[number]);
        }
      } catch {
        /* a corrupted value falls back to the defaults */
      }
    }
    const storedStopwords = safeStorage.get(STOPWORDS_KEY);
    setStopwords(storedStopwords ?? DEFAULT_STOPWORDS[locale]);
    if (storedStopwords === '') setStopwordsOn(false);
  }, [locale]);

  useEffect(() => {
    const id = setTimeout(() => {
      const ok = text ? safeStorage.trySet(TEXT_KEY, text) : true;
      if (!text) safeStorage.remove(TEXT_KEY);
      setSaveFailed(!ok);
    }, 400);
    return () => clearTimeout(id);
  }, [text]);

  useEffect(() => {
    safeStorage.set(OPTIONS_KEY, JSON.stringify({ ...options, top }));
  }, [options, top]);

  useEffect(() => {
    safeStorage.set(STOPWORDS_KEY, stopwords);
  }, [stopwords]);

  const truncated = text.length > MAX_CHARS;
  const workingText = truncated ? text.slice(0, MAX_CHARS) : text;
  const result = useMemo(
    () => countWords(workingText, options, stopwordsOn ? stopwords : '', Number(top)),
    [workingText, options, stopwords, stopwordsOn, top],
  );

  const csv = () => toCsv(result.entries);
  const maxCount = result.entries[0]?.count ?? 0;

  const download = () => {
    // The BOM makes Excel read Hangul correctly; it is not part of the copied text.
    const blob = new Blob(['\uFEFF' + csv()], { type: 'text/csv;charset=utf-8' });
    downloadBlob(blob, 'word-frequency.csv');
  };

  return (
    <Panel>
      <div class="flex flex-col gap-6">
        <Field label={ui.inputLabel} hint={ui.inputHint}>
          <Textarea
            id="wf-text"
            value={text}
            onInput={(e) => setText((e.currentTarget as HTMLTextAreaElement).value)}
            placeholder={ui.inputPlaceholder}
            class="min-h-44"
            spellcheck={false}
          />
        </Field>

        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label={ui.minLengthLabel} hint={ui.minLengthHint}>
            <TextInput
              id="wf-min-length"
              type="text"
              inputmode="numeric"
              value={String(options.minLength)}
              onInput={(e) => {
                const raw = (e.currentTarget as HTMLInputElement).value.replace(/[^\d]/g, '');
                // Keep the field editable while it is empty; 1 is the smallest usable value.
                const next = raw === '' ? 1 : Math.min(20, Math.max(1, Number(raw)));
                setOptions({ ...options, minLength: next });
              }}
              class="tabular w-24"
            />
          </Field>
          <FieldGroup label={ui.topLabel}>
            <Segmented
              value={top}
              onValue={(v) => setTop(v)}
              label={ui.topLabel}
              options={TOP_CHOICES.map((value) => ({ value, label: value }))}
            />
          </FieldGroup>
          <div class="flex flex-col gap-2.5 sm:col-span-2 lg:col-span-2">
            <Toggle
              checked={options.ignoreCase}
              onChecked={(v) => setOptions({ ...options, ignoreCase: v })}
              label={ui.ignoreCase}
            />
            <Toggle
              checked={options.includeNumbers}
              onChecked={(v) => setOptions({ ...options, includeNumbers: v })}
              label={ui.includeNumbers}
            />
            <Toggle
              checked={options.stripParticles}
              onChecked={(v) => setOptions({ ...options, stripParticles: v })}
              label={ui.stripParticles}
            />
          </div>
        </div>

        <div class="rounded-lg border border-line bg-surface-2 p-4">
          <Toggle checked={stopwordsOn} onChecked={setStopwordsOn} label={ui.stopwordsToggle} />
          {stopwordsOn ? (
            <div class="mt-3">
              <Field label={ui.stopwordsLabel} hint={ui.stopwordsHint}>
                <Textarea
                  id="wf-stopwords"
                  value={stopwords}
                  onInput={(e) => setStopwords((e.currentTarget as HTMLTextAreaElement).value)}
                  class="min-h-20 text-sm"
                  spellcheck={false}
                />
              </Field>
            </div>
          ) : null}
        </div>

        {truncated ? (
          <Notice tone="info">{ui.truncated.replace('{max}', MAX_CHARS.toLocaleString(locale))}</Notice>
        ) : null}

        <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat label={ui.totalLabel} value={result.totalWords.toLocaleString(locale)} emphasis />
          <Stat label={ui.uniqueLabel} value={result.uniqueWords.toLocaleString(locale)} />
          <Stat label={ui.droppedLabel} value={result.dropped.toLocaleString(locale)} />
          <Stat label={ui.shownLabel} value={String(result.entries.length)} />
        </div>

        <div>
          <div class="mb-2 flex flex-wrap items-center justify-between gap-2">
            <h2 class="text-sm font-semibold text-fg">{ui.tableTitle}</h2>
            <div class="flex flex-wrap gap-2">
              <CopyButton text={result.entries.length ? csv() : ''} label={ui.copyCsv} copiedLabel={ui.copied} />
              <Button size="sm" variant="secondary" disabled={!result.entries.length} onClick={download}>
                {ui.downloadCsv}
              </Button>
            </div>
          </div>

          {!text.trim() ? (
            <Notice tone="info">{ui.emptyText}</Notice>
          ) : result.entries.length === 0 ? (
            <Notice tone="info">{ui.emptyResult}</Notice>
          ) : (
            <div class="overflow-x-auto">
              <table class="w-full text-left text-sm">
                <thead class="text-xs text-muted">
                  <tr>
                    <th class="w-10 py-1.5 pr-2 text-right font-medium">{ui.rankLabel}</th>
                    <th class="py-1.5 pr-3 font-medium">{ui.wordLabel}</th>
                    <th class="w-16 py-1.5 pr-3 text-right font-medium">{ui.countLabel}</th>
                    <th class="w-16 py-1.5 pr-3 text-right font-medium">{ui.shareLabel}</th>
                    <th class="py-1.5 font-medium">
                      <span class="sr-only">{ui.barLabel}</span>
                    </th>
                  </tr>
                </thead>
                <tbody id="wf-rows">
                  {result.entries.map((entry, index) => (
                    <tr class="border-t border-line">
                      <td class="tabular py-2 pr-2 text-right text-subtle">{index + 1}</td>
                      <td class="max-w-0 truncate py-2 pr-3 font-medium text-fg" title={entry.word}>
                        {entry.word}
                      </td>
                      <td class="tabular py-2 pr-3 text-right text-fg">{entry.count.toLocaleString(locale)}</td>
                      <td class="tabular py-2 pr-3 text-right text-muted">{formatShare(entry.share)}</td>
                      <td class="w-24 py-2 sm:w-40">
                        <div class="h-2 w-full rounded-full bg-surface-2" aria-hidden="true">
                          <div
                            class="h-2 rounded-full bg-accent"
                            style={{ width: `${maxCount ? Math.max(2, (entry.count / maxCount) * 100) : 0}%` }}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <p class="text-xs text-subtle">{saveFailed ? ui.notSaved : ui.autosaved}</p>
      </div>
    </Panel>
  );
}
