import { useEffect, useMemo, useState } from 'preact/hooks';
import { Button, Field, FieldGroup, Notice, Panel, Segmented, Select, Stat, TextInput } from '../../components/ui';
import { safeStorage } from '../../lib/browser';
import type { ToolProps } from '../types';
import type { UI } from './content';
import {
  DEFAULT_RATES,
  type Contract,
  billDelta,
  byMonth,
  calcBill,
  formatWon,
  limitsForSeason,
  seasonForMonth,
} from './logic';

const USAGE_KEY = 'tools:electricity-bill-kr:usage';
const MONTH_KEY = 'tools:electricity-bill-kr:month';
const CONTRACT_KEY = 'tools:electricity-bill-kr:contract';
const RATES_KEY = 'tools:electricity-bill-kr:rates';

const MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

export default function ElectricityBill({ ui }: ToolProps<UI>) {
  const [usage, setUsage] = useState('350');
  const [month, setMonth] = useState(11);
  const [contract, setContract] = useState<Contract>('low');
  const [climate, setClimate] = useState(String(DEFAULT_RATES.climate));
  const [fuel, setFuel] = useState(String(DEFAULT_RATES.fuel));

  useEffect(() => {
    const storedUsage = safeStorage.get(USAGE_KEY);
    if (storedUsage && /^\d{1,5}$/.test(storedUsage)) setUsage(storedUsage);
    const storedMonth = Number(safeStorage.get(MONTH_KEY));
    if (Number.isInteger(storedMonth) && storedMonth >= 1 && storedMonth <= 12) setMonth(storedMonth);
    if (safeStorage.get(CONTRACT_KEY) === 'high') setContract('high');
    const storedRates = safeStorage.get(RATES_KEY);
    if (storedRates) {
      try {
        const parsed = JSON.parse(storedRates) as { climate?: string; fuel?: string };
        if (typeof parsed.climate === 'string') setClimate(parsed.climate);
        if (typeof parsed.fuel === 'string') setFuel(parsed.fuel);
      } catch {
        /* keep the defaults */
      }
    }
  }, []);

  useEffect(() => {
    safeStorage.set(USAGE_KEY, usage);
    safeStorage.set(MONTH_KEY, String(month));
    safeStorage.set(CONTRACT_KEY, contract);
    safeStorage.set(RATES_KEY, JSON.stringify({ climate, fuel }));
  }, [usage, month, contract, climate, fuel]);

  const usageNumber = Math.min(5000, Math.max(0, Number(usage.replace(/[^\d]/g, '')) || 0));
  const climateRate = Number(climate.replace(',', '.')) || 0;
  const fuelRate = Number(fuel.replace(',', '.')) || 0;
  const rates = { climate: climateRate, fuel: fuelRate };
  const bill = useMemo(
    () => calcBill(usageNumber, month, contract, rates),
    [usageNumber, month, contract, climateRate, fuelRate],
  );
  const months = useMemo(() => byMonth(usageNumber, contract, rates), [usageNumber, contract, climateRate, fuelRate]);

  const season = seasonForMonth(month);
  const [first, second] = limitsForSeason(season);
  const scale = Math.max(usageNumber, second);
  const boundaryCost = bill.nextBoundary !== null ? billDelta(bill.nextBoundary, month, contract, rates) : null;
  const cheapest = Math.min(...months.map((entry) => entry.total));

  const tierLabel = (tier: number) => {
    if (tier === 4) return ui.tierSuper;
    return ui.tierLabel.replace('{n}', String(tier));
  };

  const segmentClass = ['bg-accent', 'bg-accent/70', 'bg-accent/45', 'bg-danger'];

  return (
    <Panel>
      <div class="flex flex-col gap-6">
        <div class="grid gap-4 md:grid-cols-[minmax(0,1fr)_180px_180px]">
          <Field label={ui.usageLabel} hint={ui.usageHint}>
            <div class="flex items-center gap-3">
              <TextInput
                id="eb-usage"
                type="text"
                inputmode="numeric"
                value={usage}
                onInput={(e) => {
                  const raw = (e.currentTarget as HTMLInputElement).value.replace(/[^\d]/g, '');
                  setUsage(raw === '' ? '0' : String(Math.min(5000, Number(raw))));
                }}
                class="tabular w-28"
              />
              <input
                type="range"
                min="0"
                max="1200"
                step="10"
                value={Math.min(1200, usageNumber)}
                aria-label={ui.usageSlider}
                class="h-2 w-full accent-[var(--accent)]"
                onInput={(e) => setUsage((e.currentTarget as HTMLInputElement).value)}
              />
            </div>
          </Field>
          <Field label={ui.monthLabel}>
            <Select
              id="eb-month"
              value={String(month)}
              onValue={(v) => setMonth(Number(v))}
              options={MONTHS.map((m) => ({ value: String(m), label: ui.monthOption.replace('{n}', String(m)) }))}
            />
          </Field>
          <FieldGroup label={ui.contractLabel}>
            <Segmented
              value={contract}
              onValue={(v) => setContract(v)}
              label={ui.contractLabel}
              options={[
                { value: 'low' as Contract, label: ui.contractLow },
                { value: 'high' as Contract, label: ui.contractHigh },
              ]}
            />
          </FieldGroup>
        </div>

        <div class="rounded-lg border border-line bg-surface-2 p-4">
          <div class="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <p class="text-xs text-muted">{ui.totalLabel}</p>
              <p id="eb-total" class="text-3xl font-semibold tracking-tight text-fg">
                {formatWon(bill.total)}
              </p>
            </div>
            <div class="text-right text-xs text-muted">
              <p>
                {ui.tierUsed.replace('{tier}', tierLabel(bill.tier))} ·{' '}
                {ui.average.replace('{won}', String(bill.averagePerKwh))}
              </p>
              <p>{season === 'summer' ? ui.seasonSummer : season === 'winter' ? ui.seasonWinter : ui.seasonOther}</p>
            </div>
          </div>

          <div id="eb-tiers" class="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-surface" aria-hidden="true">
            {bill.tiers.map((slice, index) => (
              <div
                class={segmentClass[index] ?? 'bg-accent/30'}
                style={{ width: `${scale ? (slice.kwh / scale) * 100 : 0}%` }}
                title={`${tierLabel(slice.tier)} ${slice.kwh}kWh`}
              />
            ))}
          </div>
          <ul class="mt-3 grid gap-1 text-xs text-muted sm:grid-cols-2">
            {bill.tiers.map((slice) => (
              <li class="tabular flex justify-between gap-3">
                <span>
                  {tierLabel(slice.tier)} · {slice.kwh}kWh × {slice.rate}
                  {ui.wonPerKwh}
                </span>
                <span class="text-fg">{formatWon(slice.charge)}</span>
              </li>
            ))}
          </ul>

          {bill.nextBoundary !== null ? (
            <p class="mt-3 text-xs text-accent">
              {bill.nextBoundary - usageNumber === 0
                ? ui.atBoundary
                    .replace('{n}', String(bill.nextBoundary))
                    .replace('{jump}', boundaryCost !== null ? formatWon(boundaryCost) : '0원')
                : ui.nextBoundary
                    .replace('{n}', String(bill.nextBoundary))
                    .replace('{left}', String(bill.nextBoundary - usageNumber))
                    .replace('{jump}', boundaryCost !== null ? formatWon(boundaryCost) : '0원')}
            </p>
          ) : (
            <p class="mt-3 text-xs text-accent">{ui.lastTier}</p>
          )}
        </div>

        <div class="grid gap-6 lg:grid-cols-2">
          <div>
            <h2 class="mb-2 text-sm font-semibold text-fg">{ui.breakdownTitle}</h2>
            <table class="w-full text-left text-sm">
              <tbody id="eb-breakdown">
                <tr class="border-b border-line">
                  <th class="py-1.5 pr-3 font-normal text-muted">{ui.basicFee}</th>
                  <td class="tabular py-1.5 text-right text-fg">{formatWon(bill.basic)}</td>
                </tr>
                <tr class="border-b border-line">
                  <th class="py-1.5 pr-3 font-normal text-muted">{ui.energyCharge}</th>
                  <td class="tabular py-1.5 text-right text-fg">{formatWon(bill.energyCharge)}</td>
                </tr>
                <tr class="border-b border-line">
                  <th class="py-1.5 pr-3 font-normal text-muted">
                    {ui.climateFee} ({climateRate}
                    {ui.wonPerKwh})
                  </th>
                  <td class="tabular py-1.5 text-right text-fg">{formatWon(bill.climate)}</td>
                </tr>
                <tr class="border-b border-line">
                  <th class="py-1.5 pr-3 font-normal text-muted">
                    {ui.fuelFee} ({fuelRate}
                    {ui.wonPerKwh})
                  </th>
                  <td class="tabular py-1.5 text-right text-fg">{formatWon(bill.fuel)}</td>
                </tr>
                <tr class="border-b border-line">
                  <th class="py-1.5 pr-3 font-normal text-muted">{ui.subtotal}</th>
                  <td class="tabular py-1.5 text-right text-fg">{formatWon(bill.subtotal)}</td>
                </tr>
                <tr class="border-b border-line">
                  <th class="py-1.5 pr-3 font-normal text-muted">{ui.vat}</th>
                  <td class="tabular py-1.5 text-right text-fg">{formatWon(bill.vat)}</td>
                </tr>
                <tr class="border-b border-line">
                  <th class="py-1.5 pr-3 font-normal text-muted">{ui.fund}</th>
                  <td class="tabular py-1.5 text-right text-fg">{formatWon(bill.fund)}</td>
                </tr>
                <tr>
                  <th class="py-2 pr-3 font-semibold text-fg">{ui.billTotal}</th>
                  <td class="tabular py-2 text-right font-semibold text-fg">{formatWon(bill.total)}</td>
                </tr>
              </tbody>
            </table>
            <p class="mt-2 text-xs text-subtle">{ui.roundingNote}</p>
          </div>

          <div>
            <h2 class="mb-2 text-sm font-semibold text-fg">{ui.monthsTitle}</h2>
            <div class="max-h-80 overflow-y-auto">
              <table class="w-full text-left text-sm">
                <thead class="text-xs text-muted">
                  <tr>
                    <th class="py-1.5 pr-3 font-medium">{ui.monthColumn}</th>
                    <th class="py-1.5 pr-3 font-medium">{ui.seasonColumn}</th>
                    <th class="py-1.5 pr-3 text-right font-medium">{ui.billColumn}</th>
                    <th class="py-1.5 text-right font-medium">{ui.diffColumn}</th>
                  </tr>
                </thead>
                <tbody id="eb-months">
                  {months.map((entry) => (
                    <tr class={entry.month === month ? 'border-t border-line bg-accent-soft' : 'border-t border-line'}>
                      <td class="py-1.5 pr-3 text-fg">{ui.monthOption.replace('{n}', String(entry.month))}</td>
                      <td class="py-1.5 pr-3 text-muted">
                        {entry.season === 'summer'
                          ? ui.seasonSummer
                          : entry.season === 'winter'
                            ? ui.seasonWinter
                            : ui.seasonOther}
                      </td>
                      <td class="tabular py-1.5 pr-3 text-right text-fg">{formatWon(entry.total)}</td>
                      <td class="tabular py-1.5 text-right text-muted">
                        {entry.total === cheapest ? '—' : `+${formatWon(entry.total - cheapest)}`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p class="mt-2 text-xs text-subtle">{ui.monthsNote}</p>
          </div>
        </div>

        <details class="rounded-lg border border-line bg-surface-2 p-4">
          <summary class="cursor-pointer text-sm font-medium text-fg">{ui.ratesSummary}</summary>
          <div class="mt-3 grid gap-4 sm:grid-cols-2">
            <Field label={ui.climateInput} hint={ui.ratesHint}>
              <TextInput
                id="eb-climate"
                type="text"
                inputmode="decimal"
                value={climate}
                onInput={(e) => setClimate((e.currentTarget as HTMLInputElement).value)}
                class="tabular w-24"
              />
            </Field>
            <Field label={ui.fuelInput} hint={ui.ratesHint}>
              <TextInput
                id="eb-fuel"
                type="text"
                inputmode="decimal"
                value={fuel}
                onInput={(e) => setFuel((e.currentTarget as HTMLInputElement).value)}
                class="tabular w-24"
              />
            </Field>
          </div>
          <div class="mt-3 flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                setClimate(String(DEFAULT_RATES.climate));
                setFuel(String(DEFAULT_RATES.fuel));
              }}
            >
              {ui.ratesReset}
            </Button>
            <span class="text-xs text-subtle">{ui.ratesSource}</span>
          </div>
        </details>

        <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat label={ui.statUsage} value={`${usageNumber.toLocaleString('ko-KR')} kWh`} />
          <Stat label={ui.statTierRange} value={`${first} / ${second} kWh`} />
          <Stat label={ui.statMarginal} value={formatWon(bill.marginalPerKwh)} />
          <Stat label={ui.statAverage} value={formatWon(bill.averagePerKwh)} />
        </div>

        <Notice tone="info">{ui.exclusionNote}</Notice>
      </div>
    </Panel>
  );
}
