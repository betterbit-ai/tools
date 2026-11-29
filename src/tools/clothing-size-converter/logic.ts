/**
 * Pure cloth-size data and lookup — no DOM. Charts are the widely published international
 * comparison tables (US / UK / EU / FR / IT / JP / KR), not a brand's own grading: no law
 * fixes how a 66 relates to a US 8, so the tool converts labels and body measurements and
 * says so.
 *
 * Measurements are body measurements in centimetres, given as the range each label covers.
 */

export type GarmentId = 'women-tops' | 'women-bottoms' | 'men-tops';
export type Region = 'int' | 'kr' | 'us' | 'uk' | 'eu' | 'fr' | 'it' | 'jp' | 'jeans';
export type MeasureKey = 'bust' | 'waist' | 'hip' | 'chest';

export interface SizeRow {
  /** Stable id for React keys and tests. */
  id: string;
  labels: Partial<Record<Region, string>>;
  measures: Partial<Record<MeasureKey, [number, number]>>;
}

export interface Garment {
  id: GarmentId;
  regions: Region[];
  /** The measurement a shopper should use for this garment. */
  primaryMeasure: MeasureKey;
  /** Extra measurements shown when present (waist and hip for tops, etc.). */
  measures: MeasureKey[];
  rows: SizeRow[];
}

const WOMEN_TOPS: SizeRow[] = [
  {
    id: 'xs',
    labels: { int: 'XS', kr: '44', us: '0–2', uk: '4–6', eu: '32–34', fr: '34–36', it: '38–40', jp: '5–7' },
    measures: { bust: [78, 83], waist: [60, 64], hip: [83, 87] },
  },
  {
    id: 's',
    labels: { int: 'S', kr: '55', us: '4–6', uk: '8–10', eu: '36', fr: '38', it: '42', jp: '9' },
    measures: { bust: [84, 89], waist: [65, 69], hip: [88, 92] },
  },
  {
    id: 'm',
    labels: { int: 'M', kr: '66', us: '8–10', uk: '12–14', eu: '38–40', fr: '40–42', it: '44–46', jp: '11–13' },
    measures: { bust: [90, 95], waist: [70, 75], hip: [93, 98] },
  },
  {
    id: 'l',
    labels: { int: 'L', kr: '77', us: '12–14', uk: '16–18', eu: '42–44', fr: '44–46', it: '48–50', jp: '15–17' },
    measures: { bust: [96, 102], waist: [76, 82], hip: [99, 105] },
  },
  {
    id: 'xl',
    labels: { int: 'XL', kr: '88', us: '16–18', uk: '20–22', eu: '46–48', fr: '48–50', it: '52–54', jp: '19–21' },
    measures: { bust: [103, 110], waist: [83, 90], hip: [106, 113] },
  },
  {
    id: 'xxl',
    labels: { int: 'XXL', kr: '99·110', us: '20–22', uk: '24–26', eu: '50–52', fr: '52–54', it: '56–58', jp: '23–25' },
    measures: { bust: [111, 118], waist: [91, 98], hip: [114, 121] },
  },
];

const WOMEN_BOTTOMS: SizeRow[] = [
  { id: 'j24', labels: { jeans: '24', us: '0–2', uk: '4–6', eu: '32' }, measures: { waist: [60, 63], hip: [83, 86] } },
  { id: 'j26', labels: { jeans: '26', us: '4', uk: '8', eu: '34' }, measures: { waist: [64, 66], hip: [87, 89] } },
  { id: 'j28', labels: { jeans: '28', us: '6', uk: '10', eu: '36' }, measures: { waist: [67, 69], hip: [90, 92] } },
  { id: 'j30', labels: { jeans: '30', us: '8', uk: '12', eu: '38' }, measures: { waist: [70, 73], hip: [93, 95] } },
  { id: 'j32', labels: { jeans: '32', us: '10', uk: '14', eu: '40' }, measures: { waist: [74, 77], hip: [96, 98] } },
  { id: 'j34', labels: { jeans: '34', us: '12', uk: '16', eu: '42' }, measures: { waist: [78, 81], hip: [99, 101] } },
  { id: 'j36', labels: { jeans: '36', us: '14', uk: '18', eu: '44' }, measures: { waist: [82, 86], hip: [102, 105] } },
  { id: 'j38', labels: { jeans: '38', us: '16', uk: '20', eu: '46' }, measures: { waist: [87, 91], hip: [106, 109] } },
  { id: 'j40', labels: { jeans: '40', us: '18', uk: '22', eu: '48' }, measures: { waist: [92, 96], hip: [110, 113] } },
];

const MEN_TOPS: SizeRow[] = [
  {
    id: 'kr85',
    labels: { kr: '85', us: 'XXS', eu: '44', jp: 'S', int: 'XS' },
    measures: { chest: [82, 86] },
  },
  { id: 'kr90', labels: { kr: '90', us: 'XS', eu: '46', jp: 'M', int: 'S' }, measures: { chest: [87, 91] } },
  { id: 'kr95', labels: { kr: '95', us: 'S', eu: '48', jp: 'L', int: 'M' }, measures: { chest: [92, 97] } },
  { id: 'kr100', labels: { kr: '100', us: 'M', eu: '50', jp: 'XL', int: 'L' }, measures: { chest: [98, 103] } },
  { id: 'kr105', labels: { kr: '105', us: 'L', eu: '52', jp: 'XXL', int: 'XL' }, measures: { chest: [104, 109] } },
  { id: 'kr110', labels: { kr: '110', us: 'XL', eu: '54', jp: '3L', int: 'XXL' }, measures: { chest: [110, 115] } },
  { id: 'kr115', labels: { kr: '115', us: 'XXL', eu: '56', jp: '4L', int: '3XL' }, measures: { chest: [116, 121] } },
];

export const GARMENTS: Record<GarmentId, Garment> = {
  'women-tops': {
    id: 'women-tops',
    regions: ['int', 'kr', 'us', 'uk', 'eu', 'fr', 'it', 'jp'],
    primaryMeasure: 'bust',
    measures: ['bust', 'waist', 'hip'],
    rows: WOMEN_TOPS,
  },
  'women-bottoms': {
    id: 'women-bottoms',
    regions: ['jeans', 'us', 'uk', 'eu'],
    primaryMeasure: 'waist',
    measures: ['waist', 'hip'],
    rows: WOMEN_BOTTOMS,
  },
  'men-tops': {
    id: 'men-tops',
    regions: ['kr', 'us', 'eu', 'jp', 'int'],
    primaryMeasure: 'chest',
    measures: ['chest'],
    rows: MEN_TOPS,
  },
};

export const GARMENT_IDS: GarmentId[] = ['women-tops', 'women-bottoms', 'men-tops'];

export function isGarment(value: string | undefined): value is GarmentId {
  return !!value && (GARMENT_IDS as string[]).includes(value);
}

/** Distinct labels for a region, in chart order. */
export function labelOptions(garment: GarmentId, region: Region): string[] {
  const seen = new Set<string>();
  for (const row of GARMENTS[garment].rows) {
    const label = row.labels[region];
    if (label && !seen.has(label)) seen.add(label);
  }
  return [...seen];
}

/** Index of the row carrying `label` in `region`, or -1 when the label is unknown. */
export function rowIndexByLabel(garment: GarmentId, region: Region, label: string): number {
  return GARMENTS[garment].rows.findIndex((row) => row.labels[region] === label);
}

export interface MeasureMatch {
  index: number;
  /** True when the measurement falls inside the row's range. */
  exact: boolean;
  /** How far the measurement is from that row's range, in cm (0 when inside). */
  distance: number;
  /** Centimetres to the start of the next size's range, or null at the top of the chart. */
  toNext: number | null;
  /** Centimetres above the start of this size's range (negative when below it). */
  fromStart: number;
}

/**
 * Finds the row for a body measurement. A measurement between two ranges goes to the
 * nearer size, and `toNext` says how much more would reach the next one — that is what a
 * shopper standing between sizes actually needs.
 */
export function rowByMeasure(garment: GarmentId, key: MeasureKey, cm: number): MeasureMatch | null {
  const rows = GARMENTS[garment].rows;
  let best: MeasureMatch | null = null;
  for (let index = 0; index < rows.length; index++) {
    const range = rows[index].measures[key];
    if (!range) continue;
    const [min, max] = range;
    const exact = cm >= min && cm <= max;
    const distance = cm < min ? min - cm : cm > max ? cm - max : 0;
    const nextRange = rows[index + 1]?.measures[key];
    const candidate: MeasureMatch = {
      index,
      exact,
      distance,
      toNext: nextRange ? Math.max(0, nextRange[0] - cm) : null,
      fromStart: cm - min,
    };
    if (exact) return candidate;
    if (!best || distance < best.distance) best = candidate;
  }
  return best;
}

/** The range an index covers for a measurement, if the chart has one. */
export function measureRange(garment: GarmentId, index: number, key: MeasureKey): [number, number] | null {
  return GARMENTS[garment].rows[index]?.measures[key] ?? null;
}

/** "84–89 cm" — the range for a measurement cell. */
export function formatRange(range: [number, number] | null | undefined): string {
  if (!range) return '—';
  return `${range[0]}–${range[1]} cm`;
}

export function cmToInch(cm: number): number {
  return Math.round((cm / 2.54) * 10) / 10;
}

export function inchToCm(inch: number): number {
  return Math.round(inch * 2.54 * 10) / 10;
}

/** Accepts "84", "84.5" and a comma decimal, returns null for anything else. */
export function parseMeasure(raw: string): number | null {
  const cleaned = raw.replace(',', '.').trim();
  if (!/^\d{1,3}(?:\.\d{1,2})?$/.test(cleaned)) return null;
  const value = Number(cleaned);
  if (!Number.isFinite(value) || value <= 0 || value > 400) return null;
  return value;
}
