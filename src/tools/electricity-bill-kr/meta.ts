import type { ToolMeta } from '../types';

export const meta: ToolMeta = {
  slug: 'electricity-bill-kr',
  category: 'calculator',
  icon: 'zap',
  added: '2026-11-29',
  updated: '2026-11-29',
  edges: ['design', 'features', 'usability'],
  competitors: [
    {
      name: 'AZ계산기 전기요금 계산기',
      url: 'https://azcalc.kr/calculators/electricity-bill/',
      weakness:
        'The breakdown shows the climate and fuel charges as one combined line (4,200원 at 300 kWh), so when the quarterly fuel rate changes you cannot see which figure moved, and the energy charge is a single total with no tier slices. (Strength: editable rates and a sourced 2026-10-13 verification date.)',
    },
    {
      name: 'KOSUNI 계산기 전기요금',
      url: 'https://calc.kosuni.com/electric/bill/',
      weakness:
        'It has no low/high voltage choice in the form, so an apartment on a high-voltage contract gets a low-voltage estimate it cannot correct, and the result is one month only — there is no way to see what the same usage costs in July versus October. (Strength: a clear 항목별 breakdown table.)',
    },
    {
      name: 'opyeb 전기요금 계산기',
      url: 'https://electric.opyeb.com/',
      weakness:
        'Its output is the amount due plus an average per kWh; the tier split is a separate table below, with no per-kWh marginal price and no month comparison, and the rates are fixed text you cannot edit when a new quarter is announced. (Strength: a print/PDF summary of the calculation.)',
    },
    {
      name: 'moneylog 전기요금 계산기',
      url: 'https://moneylog.io.kr/calc/electricity-bill.html',
      weakness:
        'The most complete of these, but the detail lives behind a 자세히 입력 panel with a nine-option welfare-discount menu and meter-period pickers — a plain “what does 350 kWh cost” question runs into a KEPCO-replica form, and the tier explanation sits in a separate article. (Strength: prorated meter periods and welfare discounts that match KEPCO ON.)',
    },
  ],
  related: ['discount-calculator', 'vat-calculator', 'percentage-calculator'],
};
