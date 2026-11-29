/**
 * Korean residential electricity bill (주택용 전력) — pure calculation, no DOM.
 *
 * The bill is built the way KEPCO builds it: a progressive energy charge that fills each
 * tier from the bottom, then one basic fee for the tier the month ends in, then the
 * climate-environment and fuel-adjustment charges, VAT at 10% and the 2.7% energy-industry
 * fund. Each rounding step is the one the tariff uses: won truncation for the basic and
 * energy charges, half-up for VAT, and 10-won truncation for the fund and the total.
 *
 * Rates are the 2026 4th-quarter figures from KEPCO's 주택용 tariff table (unchanged since
 * 2024-04-01) and the 2026-09-21 fuel-adjustment notice; the tool exposes the two rates
 * that change by quarter or year so a later notice can be entered without a code change.
 */

export type Contract = 'low' | 'high';
export type Season = 'other' | 'summer' | 'winter';

export interface Tariff {
  /** 기본요금 by tier, won per household. */
  base: readonly [number, number, number];
  /** 전력량요금 by tier, won per kWh. */
  energy: readonly [number, number, number];
  /** 슈퍼유저요금 above 1,000 kWh in summer and winter. */
  superUser: number;
}

export const TARIFFS: Record<Contract, Tariff> = {
  low: { base: [910, 1600, 7300], energy: [120.0, 214.6, 307.3], superUser: 736.2 },
  high: { base: [730, 1260, 6060], energy: [105.0, 174.0, 242.3], superUser: 601.3 },
};

/** Tier ceilings in kWh: [end of tier 1, end of tier 2]. */
export const TIER_LIMITS: Record<'other' | 'summer', [number, number]> = {
  other: [200, 400],
  summer: [300, 450],
};

/** Above this usage the super-user rate applies in summer and winter. */
export const SUPER_USER_FROM = 1000;

export const DEFAULT_RATES = { climate: 9.0, fuel: 5.0 } as const;

export function seasonForMonth(month: number): Season {
  if (month === 7 || month === 8) return 'summer';
  if (month === 12 || month === 1 || month === 2) return 'winter';
  return 'other';
}

/** Summer widens the tiers; winter keeps them but adds the super-user rate. */
export function limitsForSeason(season: Season): [number, number] {
  return season === 'summer' ? TIER_LIMITS.summer : TIER_LIMITS.other;
}

export interface TierCharge {
  tier: 1 | 2 | 3 | 4;
  kwh: number;
  rate: number;
  charge: number;
}

export interface Bill {
  usage: number;
  season: Season;
  contract: Contract;
  /** The tier the whole month is billed in (decides the basic fee). */
  tier: 1 | 2 | 3;
  basic: number;
  tiers: TierCharge[];
  energyCharge: number;
  climate: number;
  fuel: number;
  /** 기본 + 전력량 + 기후환경 + 연료비조정 = 전기요금계. */
  subtotal: number;
  vat: number;
  fund: number;
  /** Final billed amount, 10-won truncated. */
  total: number;
  /** Total ÷ usage, won per kWh. */
  averagePerKwh: number;
  /** Next tier boundary in kWh, or null above the last tier. */
  nextBoundary: number | null;
  /** What one more kWh costs at this usage — the marginal price. */
  marginalPerKwh: number;
  /** Extra won caused by crossing the next boundary with one kWh (0 when not near it). */
  boundaryJump: number;
}

const floorWon = (value: number) => Math.floor(value);
const floor10 = (value: number) => Math.floor(value / 10) * 10;
const roundHalfUp = (value: number) => Math.floor(value + 0.5);

/** Splits usage into tier slices using the season's ceilings and the super-user rule. */
export function tierSlices(usage: number, season: Season): { kwh: number; rateIndex: 0 | 1 | 2 | 3 }[] {
  const [first, second] = limitsForSeason(season);
  const slices: { kwh: number; rateIndex: 0 | 1 | 2 | 3 }[] = [];
  const remaining = Math.max(0, Math.floor(usage));
  const t1 = Math.min(remaining, first);
  if (t1 > 0) slices.push({ kwh: t1, rateIndex: 0 });
  const t2 = Math.min(Math.max(remaining - first, 0), second - first);
  if (t2 > 0) slices.push({ kwh: t2, rateIndex: 1 });
  const aboveSecond = Math.max(remaining - second, 0);
  const superUser = season === 'summer' || season === 'winter';
  const normal = superUser ? Math.min(aboveSecond, Math.max(SUPER_USER_FROM - second, 0)) : aboveSecond;
  if (normal > 0) slices.push({ kwh: normal, rateIndex: 2 });
  if (superUser && aboveSecond > normal) slices.push({ kwh: aboveSecond - normal, rateIndex: 3 });
  return slices;
}

export interface CalcOptions {
  climate?: number;
  fuel?: number;
}

interface Core {
  usage: number;
  season: Season;
  tier: 1 | 2 | 3;
  basic: number;
  tiers: TierCharge[];
  energyCharge: number;
  climate: number;
  fuel: number;
  subtotal: number;
  vat: number;
  fund: number;
  total: number;
}

/** The bill without the boundary-jump figure, so the jump can be computed from two cores. */
function billCore(usage: number, month: number, contract: Contract, climateRate: number, fuelRate: number): Core {
  const season = seasonForMonth(month);
  const tariff = TARIFFS[contract];
  const rounded = Math.max(0, Math.floor(usage));

  const tiers: TierCharge[] = tierSlices(rounded, season).map((slice) => {
    const rate = slice.rateIndex === 3 ? tariff.superUser : tariff.energy[slice.rateIndex];
    return {
      tier: (slice.rateIndex + 1) as 1 | 2 | 3 | 4,
      kwh: slice.kwh,
      rate,
      charge: floorWon(slice.kwh * rate),
    };
  });

  const [first, second] = limitsForSeason(season);
  const tier: 1 | 2 | 3 = rounded <= first ? 1 : rounded <= second ? 2 : 3;
  const basic = tariff.base[tier - 1];
  const energyCharge = floorWon(tiers.reduce((sum, slice) => sum + slice.charge, 0));
  const climate = floorWon(rounded * climateRate);
  const fuel = floorWon(rounded * fuelRate);
  const subtotal = basic + energyCharge + climate + fuel;
  const vat = roundHalfUp(subtotal * 0.1);
  const fund = floor10(subtotal * 0.027);
  const total = floor10(subtotal + vat + fund);

  return { usage: rounded, season, tier, basic, tiers, energyCharge, climate, fuel, subtotal, vat, fund, total };
}

export function calcBill(usage: number, month: number, contract: Contract, options: CalcOptions = {}): Bill {
  const climateRate = options.climate ?? DEFAULT_RATES.climate;
  const fuelRate = options.fuel ?? DEFAULT_RATES.fuel;
  const core = billCore(usage, month, contract, climateRate, fuelRate);
  const [first, second] = limitsForSeason(core.season);
  const marginalPerKwh = marginalRate(core.usage, core.season, TARIFFS[contract], climateRate, fuelRate);
  const jump = boundaryJump(core.usage, first, second, core.season, contract, climateRate, fuelRate);

  return {
    ...core,
    contract,
    averagePerKwh: core.usage > 0 ? Math.round((core.total / core.usage) * 10) / 10 : 0,
    nextBoundary: core.usage <= first ? first : core.usage <= second ? second : null,
    marginalPerKwh,
    boundaryJump: jump,
  };
}

/** The price of the next kWh, including all the percentages that ride on it. */
function marginalRate(usage: number, season: Season, tariff: Tariff, climateRate: number, fuelRate: number): number {
  const [first, second] = limitsForSeason(season);
  const superUserOn = (season === 'summer' || season === 'winter') && usage >= SUPER_USER_FROM;
  const energy = superUserOn
    ? tariff.superUser
    : usage < first
      ? tariff.energy[0]
      : usage < second
        ? tariff.energy[1]
        : tariff.energy[2];
  const beforeTax = energy + climateRate + fuelRate;
  return Math.round(beforeTax * 1.1 * 1.027 * 10) / 10;
}

/**
 * The extra charge from crossing the next boundary with exactly one kWh. It is not just the
 * higher rate: the basic fee jumps by a tier at the same moment, which is what makes a
 * 1 kWh increase cost thousands of won.
 */
function boundaryJump(
  usage: number,
  first: number,
  second: number,
  season: Season,
  contract: Contract,
  climateRate: number,
  fuelRate: number,
): number {
  const boundary = usage === first ? first : usage === second ? second : null;
  if (boundary === null) return 0;
  const month = monthForSeason(season);
  const before = billCore(boundary, month, contract, climateRate, fuelRate);
  const after = billCore(boundary + 1, month, contract, climateRate, fuelRate);
  return after.total - before.total;
}

/** A month that produces the season, so a core and this helper agree. */
function monthForSeason(season: Season): number {
  if (season === 'summer') return 7;
  if (season === 'winter') return 12;
  return 4;
}

/** Bill for a usage with the contract kept, used by the boundary-jump note in the UI. */
export function billDelta(
  usage: number,
  month: number,
  contract: Contract,
  options: CalcOptions = {},
  byKwh = 1,
): number {
  return calcBill(usage + byKwh, month, contract, options).total - calcBill(usage, month, contract, options).total;
}

/** The same usage in every month, for the summer-widening comparison table. */
export function byMonth(
  usage: number,
  contract: Contract,
  options: CalcOptions = {},
): { month: number; season: Season; total: number }[] {
  return Array.from({ length: 12 }, (_, index) => {
    const month = index + 1;
    return { month, season: seasonForMonth(month), total: calcBill(usage, month, contract, options).total };
  });
}

export function formatWon(value: number): string {
  return `${Math.round(value).toLocaleString('ko-KR')}원`;
}
