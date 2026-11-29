import { describe, expect, it } from 'vitest';
import {
  DEFAULT_RATES,
  SUPER_USER_FROM,
  TIER_LIMITS,
  TARIFFS,
  billDelta,
  byMonth,
  calcBill,
  formatWon,
  limitsForSeason,
  seasonForMonth,
  tierSlices,
} from './logic';

describe('tariff table', () => {
  it('holds the published KEPCO residential rates', () => {
    expect(TARIFFS.low.base).toEqual([910, 1600, 7300]);
    expect(TARIFFS.low.energy).toEqual([120.0, 214.6, 307.3]);
    expect(TARIFFS.high.base).toEqual([730, 1260, 6060]);
    expect(TARIFFS.high.energy).toEqual([105.0, 174.0, 242.3]);
    expect(TARIFFS.low.superUser).toBe(736.2);
    expect(TARIFFS.high.superUser).toBe(601.3);
    expect(DEFAULT_RATES).toEqual({ climate: 9.0, fuel: 5.0 });
  });

  it('maps months to seasons', () => {
    expect([1, 2, 7, 8, 12].map(seasonForMonth)).toEqual(['winter', 'winter', 'summer', 'summer', 'winter']);
    expect([3, 4, 6, 9, 11].map(seasonForMonth)).toEqual(['other', 'other', 'other', 'other', 'other']);
  });

  it('widens the tiers only in summer', () => {
    expect(limitsForSeason('other')).toEqual([200, 400]);
    expect(limitsForSeason('winter')).toEqual([200, 400]);
    expect(limitsForSeason('summer')).toEqual([300, 450]);
    expect(TIER_LIMITS.summer).toEqual([300, 450]);
  });
});

describe('tier slicing', () => {
  it('fills each tier from the bottom', () => {
    expect(tierSlices(150, 'other')).toEqual([{ kwh: 150, rateIndex: 0 }]);
    expect(tierSlices(300, 'other')).toEqual([
      { kwh: 200, rateIndex: 0 },
      { kwh: 100, rateIndex: 1 },
    ]);
    expect(tierSlices(450, 'other')).toEqual([
      { kwh: 200, rateIndex: 0 },
      { kwh: 200, rateIndex: 1 },
      { kwh: 50, rateIndex: 2 },
    ]);
  });

  it('uses the summer ceilings', () => {
    expect(tierSlices(450, 'summer')).toEqual([
      { kwh: 300, rateIndex: 0 },
      { kwh: 150, rateIndex: 1 },
    ]);
  });

  it('charges the super-user rate only in summer and winter, above 1,000 kWh', () => {
    expect(tierSlices(1200, 'summer')).toEqual([
      { kwh: 300, rateIndex: 0 },
      { kwh: 150, rateIndex: 1 },
      { kwh: 550, rateIndex: 2 },
      { kwh: 200, rateIndex: 3 },
    ]);
    expect(tierSlices(1200, 'winter')).toEqual([
      { kwh: 200, rateIndex: 0 },
      { kwh: 200, rateIndex: 1 },
      { kwh: 600, rateIndex: 2 },
      { kwh: 200, rateIndex: 3 },
    ]);
    // April is not a super-user month: everything above the tiers is charged at tier 3.
    expect(tierSlices(1200, 'other')).toEqual([
      { kwh: 200, rateIndex: 0 },
      { kwh: 200, rateIndex: 1 },
      { kwh: 800, rateIndex: 2 },
    ]);
  });

  it('handles zero and negative usage', () => {
    expect(tierSlices(0, 'other')).toEqual([]);
    expect(tierSlices(-10, 'other')).toEqual([]);
  });
});

describe('calcBill', () => {
  it('reproduces KEPCO’s worked example: 300 kWh, other season, low voltage = 57,760 won', () => {
    const bill = calcBill(300, 4, 'low');
    expect(bill.basic).toBe(1600);
    expect(bill.energyCharge).toBe(45460);
    expect(bill.climate).toBe(2700);
    expect(bill.fuel).toBe(1500);
    expect(bill.subtotal).toBe(51260);
    expect(bill.vat).toBe(5126);
    expect(bill.fund).toBe(1380);
    expect(bill.total).toBe(57760);
  });

  it('reproduces the summer example: 450 kWh in July = 85,740 won', () => {
    const bill = calcBill(450, 7, 'low');
    expect(bill.tier).toBe(2);
    expect(bill.basic).toBe(1600);
    expect(bill.energyCharge).toBe(68190);
    expect(bill.subtotal).toBe(76090);
    expect(bill.total).toBe(85740);
  });

  it('reproduces 350 kWh in the other season = 70,640 won', () => {
    expect(calcBill(350, 10, 'low').total).toBe(70640);
  });

  it('bills the same 450 kWh more in October than in July', () => {
    const summer = calcBill(450, 8, 'low').total;
    const autumn = calcBill(450, 10, 'low').total;
    expect(summer).toBe(85740);
    expect(autumn).toBe(108050);
    expect(autumn - summer).toBe(22310);
  });

  it('keeps the basic fee at one tier for the whole month', () => {
    expect(calcBill(200, 3, 'low').tier).toBe(1);
    expect(calcBill(201, 3, 'low').tier).toBe(2);
    expect(calcBill(400, 3, 'low').tier).toBe(2);
    expect(calcBill(401, 3, 'low').tier).toBe(3);
    expect(calcBill(400, 3, 'low').basic).toBe(1600);
    expect(calcBill(401, 3, 'low').basic).toBe(7300);
  });

  it('charges high voltage less at the same usage', () => {
    const low = calcBill(300, 4, 'low');
    const high = calcBill(300, 4, 'high');
    expect(high.total).toBeLessThan(low.total);
    expect(high.basic).toBe(1260);
    expect(high.energyCharge).toBe(200 * 105 + 100 * 174);
  });

  it('applies the super-user rate above 1,000 kWh in summer', () => {
    const at1000 = calcBill(1000, 7, 'low');
    const at1100 = calcBill(1100, 7, 'low');
    expect(at1000.tiers.some((tier) => tier.tier === 4)).toBe(false);
    expect(at1100.tiers.some((tier) => tier.tier === 4)).toBe(true);
    const superUserSlice = at1100.tiers.find((tier) => tier.tier === 4)!;
    expect(superUserSlice.rate).toBe(736.2);
    expect(superUserSlice.kwh).toBe(100);
    expect(SUPER_USER_FROM).toBe(1000);
  });

  it('truncates the fund and the total to 10 won', () => {
    const bill = calcBill(137, 5, 'low');
    expect(bill.fund % 10).toBe(0);
    expect(bill.total % 10).toBe(0);
    expect(bill.vat).toBe(Math.floor((bill.subtotal * 0.1) / 1 + 0.5));
  });

  it('honours edited climate and fuel rates', () => {
    const base = calcBill(300, 4, 'low');
    const edited = calcBill(300, 4, 'low', { climate: 12, fuel: 7 });
    expect(edited.climate).toBe(3600);
    expect(edited.fuel).toBe(2100);
    expect(edited.total).toBeGreaterThan(base.total);
    const waived = calcBill(300, 4, 'low', { climate: 9, fuel: 0 });
    expect(waived.total).toBeLessThan(base.total);
  });

  it('rounds usage down and reports zero for no usage', () => {
    const bill = calcBill(100.9, 4, 'low');
    expect(bill.usage).toBe(100);
    const zero = calcBill(0, 4, 'low');
    // The basic fee stands even at zero usage; VAT and the fund are charged on it.
    expect(zero.total).toBe(1020);
    expect(zero.averagePerKwh).toBe(0);
    expect(zero.tiers).toEqual([]);
  });

  it('reports the next boundary and stops after the last tier', () => {
    expect(calcBill(150, 4, 'low').nextBoundary).toBe(200);
    expect(calcBill(250, 4, 'low').nextBoundary).toBe(400);
    // Sitting exactly on a boundary still has a next one: the single kWh that crosses it.
    expect(calcBill(400, 4, 'low').nextBoundary).toBe(400);
    expect(calcBill(450, 7, 'low').nextBoundary).toBe(450);
    expect(calcBill(450, 4, 'low').nextBoundary).toBeNull();
    expect(calcBill(450, 10, 'low').nextBoundary).toBeNull();
  });

  it('shows the boundary jump only when sitting exactly on a boundary', () => {
    const onBoundary = calcBill(400, 4, 'low');
    expect(onBoundary.boundaryJump).toBe(6780);
    expect(calcBill(399, 4, 'low').boundaryJump).toBe(0);
    expect(calcBill(200, 4, 'low').boundaryJump).toBe(1040);
  });

  it('prices the next kWh above its tier rate because of VAT and the fund', () => {
    const bill = calcBill(250, 4, 'low');
    // 214.6 + 9 + 5 = 228.6, times 1.1 and 1.027, rounded to 0.1
    expect(bill.marginalPerKwh).toBe(258.2);
  });

  it('gives a per-kWh average above the tier-1 rate at higher usage', () => {
    const bill = calcBill(400, 4, 'low');
    expect(bill.averagePerKwh).toBeGreaterThan(120);
    expect(bill.averagePerKwh).toBeLessThan(307.3);
  });
});

describe('billDelta / byMonth / formatWon', () => {
  it('computes the cost of one more kWh', () => {
    const delta = billDelta(250, 4, 'low');
    expect(delta).toBeGreaterThan(200);
    expect(delta).toBeLessThan(400);
  });

  it('lists twelve months with July and August cheapest for the same usage', () => {
    const months = byMonth(450, 'low');
    expect(months).toHaveLength(12);
    const july = months.find((month) => month.month === 7)!;
    const october = months.find((month) => month.month === 10)!;
    expect(july.season).toBe('summer');
    expect(october.season).toBe('other');
    expect(july.total).toBe(85740);
    expect(october.total).toBe(108050);
  });

  it('formats won with a thousands separator', () => {
    expect(formatWon(57760)).toBe('57,760원');
    expect(formatWon(0)).toBe('0원');
  });
});
