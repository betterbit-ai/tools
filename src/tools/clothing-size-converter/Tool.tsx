import { useEffect, useMemo, useState } from 'preact/hooks';
import { Field, FieldGroup, Notice, Panel, Segmented, Select, TextInput } from '../../components/ui';
import { safeStorage } from '../../lib/browser';
import type { ToolProps } from '../types';
import type { UI } from './content';
import {
  GARMENTS,
  GARMENT_IDS,
  type GarmentId,
  type MeasureKey,
  type Region,
  cmToInch,
  formatRange,
  inchToCm,
  labelOptions,
  measureRange,
  parseMeasure,
  rowByMeasure,
  rowIndexByLabel,
} from './logic';

const GARMENT_KEY = 'tools:clothing-size-converter:garment';
const REGION_KEY = 'tools:clothing-size-converter:region';
const SIZE_KEY = 'tools:clothing-size-converter:size';
const UNIT_KEY = 'tools:clothing-size-converter:unit';
const MODE_KEY = 'tools:clothing-size-converter:mode';

type Mode = 'label' | 'measure';
type Unit = 'cm' | 'in';

export default function ClothingSizeConverter({ ui }: ToolProps<UI>) {
  const [garment, setGarment] = useState<GarmentId>('women-tops');
  const [mode, setMode] = useState<Mode>('label');
  const [region, setRegion] = useState<Region>('kr');
  const [size, setSize] = useState('66');
  const [measure, setMeasure] = useState('');
  const [unit, setUnit] = useState<Unit>('cm');

  useEffect(() => {
    const storedGarment = safeStorage.get(GARMENT_KEY);
    const nextGarment =
      storedGarment && (GARMENT_IDS as string[]).includes(storedGarment) ? (storedGarment as GarmentId) : 'women-tops';
    setGarment(nextGarment);

    const storedRegion = safeStorage.get(REGION_KEY) as Region | null;
    const regions = GARMENTS[nextGarment].regions;
    // A first visit opens on the Korean column, which is the label most visitors know.
    const storedIsValid = !!storedRegion && regions.includes(storedRegion);
    const nextRegion = storedIsValid ? (storedRegion as Region) : regions.includes('kr') ? 'kr' : regions[0];
    setRegion(nextRegion);

    const storedSize = safeStorage.get(SIZE_KEY);
    const options = labelOptions(nextGarment, nextRegion);
    if (storedSize && options.includes(storedSize)) setSize(storedSize);
    else setSize(nextRegion === 'kr' && options.includes('66') ? '66' : (options[0] ?? ''));

    const storedUnit = safeStorage.get(UNIT_KEY);
    if (storedUnit === 'cm' || storedUnit === 'in') setUnit(storedUnit);
    const storedMode = safeStorage.get(MODE_KEY);
    if (storedMode === 'label' || storedMode === 'measure') setMode(storedMode);
  }, []);

  useEffect(() => {
    safeStorage.set(GARMENT_KEY, garment);
    safeStorage.set(REGION_KEY, region);
    safeStorage.set(SIZE_KEY, size);
    safeStorage.set(UNIT_KEY, unit);
    safeStorage.set(MODE_KEY, mode);
  }, [garment, region, size, unit, mode]);

  const chart = GARMENTS[garment];
  const regions = chart.regions;
  const sizes = labelOptions(garment, region);

  const changeGarment = (next: GarmentId) => {
    setGarment(next);
    const nextRegions = GARMENTS[next].regions;
    const nextRegion = nextRegions.includes(region) ? region : nextRegions[0];
    setRegion(nextRegion);
    setSize(labelOptions(next, nextRegion)[0] ?? '');
  };

  const changeRegion = (next: Region) => {
    setRegion(next);
    const options = labelOptions(garment, next);
    if (!options.includes(size)) setSize(options[0] ?? '');
  };

  const parsed = parseMeasure(measure);
  const cm = parsed === null ? null : unit === 'in' ? inchToCm(parsed) : parsed;
  const match = mode === 'measure' && cm !== null ? rowByMeasure(garment, chart.primaryMeasure, cm) : null;
  const activeIndex = mode === 'label' ? rowIndexByLabel(garment, region, size) : (match?.index ?? -1);
  const activeRow = activeIndex >= 0 ? chart.rows[activeIndex] : null;

  const regionLabel = (key: Region) => ui[`region_${key}` as keyof UI] as string;
  const measureLabel = (key: MeasureKey) => ui[`measure_${key}` as keyof UI] as string;

  const headline = useMemo(() => {
    if (!activeRow) return '';
    if (mode === 'label') return `${regionLabel(region)} ${size}`;
    const range = activeRow.measures[chart.primaryMeasure];
    return range ? formatRange(range) : '';
  }, [activeRow, mode, region, size, chart.primaryMeasure]);

  const gapNote = () => {
    if (mode !== 'measure' || !match || cm === null) return null;
    if (match.exact) {
      return match.toNext !== null && match.toNext > 0
        ? ui.gapToNext.replace('{n}', String(match.toNext)).replace('{measure}', measureLabel(chart.primaryMeasure))
        : ui.topSize;
    }
    return ui.betweenSizes
      .replace('{n}', String(match.distance))
      .replace('{measure}', measureLabel(chart.primaryMeasure));
  };

  return (
    <Panel>
      <div class="flex flex-col gap-6">
        <div class="grid gap-4 sm:grid-cols-2">
          <Field label={ui.garmentLabel}>
            <Select
              value={garment}
              onValue={(v) => changeGarment(v as GarmentId)}
              id="cl-garment"
              options={GARMENT_IDS.map((id) => ({ value: id, label: ui[`garment_${id}` as keyof UI] as string }))}
            />
          </Field>
          <FieldGroup label={ui.modeLabel}>
            <Segmented
              value={mode}
              onValue={(v) => setMode(v)}
              label={ui.modeLabel}
              options={[
                { value: 'label' as Mode, label: ui.modeLabelSize },
                { value: 'measure' as Mode, label: ui.modeMeasure },
              ]}
            />
          </FieldGroup>
        </div>

        {mode === 'label' ? (
          <div class="grid gap-4 sm:grid-cols-2">
            <Field label={ui.regionLabel}>
              <Select
                value={region}
                onValue={(v) => changeRegion(v as Region)}
                id="cl-region"
                options={regions.map((r) => ({ value: r, label: regionLabel(r) }))}
              />
            </Field>
            <Field label={ui.sizeLabel}>
              <Select
                value={size}
                onValue={setSize}
                id="cl-size"
                options={sizes.map((s) => ({ value: s, label: s }))}
              />
            </Field>
          </div>
        ) : (
          <div class="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto]">
            <Field label={ui[`measure_${chart.primaryMeasure}` as keyof UI] as string} hint={ui.measureHint}>
              <TextInput
                id="cl-measure"
                type="text"
                inputmode="decimal"
                value={measure}
                onInput={(e) => setMeasure((e.currentTarget as HTMLInputElement).value)}
                placeholder={unit === 'cm' ? '84' : '33'}
                class="tabular w-32"
              />
            </Field>
            <FieldGroup label={ui.unitLabel}>
              <Segmented
                value={unit}
                onValue={(v) => setUnit(v)}
                label={ui.unitLabel}
                options={[
                  { value: 'cm' as Unit, label: 'cm' },
                  { value: 'in' as Unit, label: 'inch' },
                ]}
              />
            </FieldGroup>
          </div>
        )}

        {measure !== '' && parsed === null ? <Notice tone="danger">{ui.measureInvalid}</Notice> : null}

        {activeRow ? (
          <div class="rounded-lg border border-line bg-surface-2 p-4" id="cl-result">
            <div class="flex flex-wrap items-baseline gap-3">
              <span class="text-2xl font-semibold tracking-tight text-fg">
                {mode === 'label' ? activeRow.labels.int : (activeRow.labels.int ?? activeRow.labels.kr)}
              </span>
              <span class="text-sm text-muted">{headline}</span>
              {mode === 'measure' && cm !== null ? (
                <span class="text-xs text-subtle">
                  {unit === 'in' ? `${cmToInch(cm)} in → ${cm} cm` : `${cm} cm · ${cmToInch(cm)} in`}
                </span>
              ) : null}
            </div>
            <dl class="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-4">
              {regions.map((r) => (
                <div>
                  <dt class="text-xs text-subtle">{regionLabel(r)}</dt>
                  <dd class="tabular text-sm font-medium text-fg">{activeRow.labels[r] ?? '—'}</dd>
                </div>
              ))}
            </dl>
            <p class="mt-3 text-xs text-muted">
              {chart.measures.map((key) => `${measureLabel(key)} ${formatRange(activeRow.measures[key])}`).join(' · ')}
            </p>
            {gapNote() ? <p class="mt-1 text-xs text-accent">{gapNote()}</p> : null}
          </div>
        ) : mode === 'label' ? (
          <Notice tone="info">{ui.pickSize}</Notice>
        ) : null}

        <div>
          <h2 class="mb-2 text-sm font-semibold text-fg">{ui.chartTitle}</h2>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-sm">
              <thead class="text-xs text-muted">
                <tr>
                  {regions.map((r) => (
                    <th class="whitespace-nowrap py-1.5 pr-3 font-medium">{regionLabel(r)}</th>
                  ))}
                  {chart.measures.map((key) => (
                    <th class="whitespace-nowrap py-1.5 pr-3 font-medium">{measureLabel(key)}</th>
                  ))}
                </tr>
              </thead>
              <tbody id="cl-rows">
                {chart.rows.map((row, index) => (
                  <tr
                    class={
                      index === activeIndex
                        ? 'border-t border-line bg-accent-soft'
                        : 'border-t border-line hover:bg-surface-2'
                    }
                  >
                    {regions.map((r) => (
                      <td class="whitespace-nowrap py-2 pr-3">
                        {mode === 'label' && r === region ? (
                          <button
                            type="button"
                            class="font-semibold text-accent underline decoration-1 underline-offset-2"
                            onClick={() => setSize(row.labels[r] ?? '')}
                          >
                            {row.labels[r] ?? '—'}
                          </button>
                        ) : (
                          <span class={index === activeIndex ? 'font-medium text-fg' : 'text-fg'}>
                            {row.labels[r] ?? '—'}
                          </span>
                        )}
                      </td>
                    ))}
                    {chart.measures.map((key) => (
                      <td class="tabular whitespace-nowrap py-2 pr-3 text-muted">
                        {formatRange(row.measures[key]).replace(' cm', '')}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p class="mt-2 text-xs text-subtle">{ui.chartNote}</p>
        </div>
      </div>
    </Panel>
  );
}
