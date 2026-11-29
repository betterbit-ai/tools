import { describe, expect, it } from 'vitest';
import {
  GARMENTS,
  cmToInch,
  formatRange,
  inchToCm,
  isGarment,
  labelOptions,
  measureRange,
  parseMeasure,
  rowByMeasure,
  rowIndexByLabel,
} from './logic';

describe('chart data', () => {
  it('keeps every row internally consistent', () => {
    for (const garment of Object.values(GARMENTS)) {
      for (const row of garment.rows) {
        for (const key of garment.measures) {
          const range = row.measures[key];
          expect(range, `${garment.id}/${row.id}/${key}`).toBeDefined();
          expect(range![0]).toBeLessThan(range![1]);
        }
        for (const region of garment.regions) {
          expect(row.labels[region], `${garment.id}/${row.id} lacks ${region}`).toBeTruthy();
        }
      }
    }
  });

  it('orders rows by increasing measurement', () => {
    for (const garment of Object.values(GARMENTS)) {
      const starts = garment.rows.map((row) => row.measures[garment.primaryMeasure]![0]);
      expect(starts).toEqual([...starts].sort((a, b) => a - b));
    }
  });

  it('has no duplicate label inside one region', () => {
    for (const garment of Object.values(GARMENTS)) {
      for (const region of garment.regions) {
        const labels = garment.rows.map((row) => row.labels[region]);
        expect(new Set(labels).size).toBe(labels.length);
      }
    }
  });
});

describe('label lookup', () => {
  it('lists labels in chart order', () => {
    expect(labelOptions('women-tops', 'kr')).toEqual(['44', '55', '66', '77', '88', '99·110']);
    expect(labelOptions('men-tops', 'kr')).toEqual(['85', '90', '95', '100', '105', '110', '115']);
    expect(labelOptions('women-bottoms', 'jeans')[0]).toBe('24');
  });

  it('finds a Korean size and reads its other labels', () => {
    const index = rowIndexByLabel('women-tops', 'kr', '66');
    expect(index).toBe(2);
    const row = GARMENTS['women-tops'].rows[index];
    expect(row.labels.us).toBe('8–10');
    expect(row.labels.uk).toBe('12–14');
    expect(row.labels.eu).toBe('38–40');
    expect(row.labels.jp).toBe('11–13');
  });

  it('finds a US size and a UK size', () => {
    expect(rowIndexByLabel('women-tops', 'us', '4–6')).toBe(1);
    expect(rowIndexByLabel('women-tops', 'uk', '16–18')).toBe(3);
    expect(rowIndexByLabel('men-tops', 'us', 'M')).toBe(3);
  });

  it('returns -1 for an unknown label', () => {
    expect(rowIndexByLabel('women-tops', 'kr', '120')).toBe(-1);
    expect(rowIndexByLabel('women-tops', 'jeans', '24')).toBe(-1);
  });

  it('validates garment ids', () => {
    expect(isGarment('men-tops')).toBe(true);
    expect(isGarment('shoes')).toBe(false);
    expect(isGarment(undefined)).toBe(false);
  });
});

describe('measurement lookup', () => {
  it('matches a bust measurement inside a range', () => {
    const match = rowByMeasure('women-tops', 'bust', 92);
    expect(match).toMatchObject({ index: 2, exact: true, distance: 0 });
    expect(match!.toNext).toBe(96 - 92);
  });

  it('gives the nearer size when the measurement falls between ranges', () => {
    // 89.5 is 0.5 under S's top (89) and 0.5 over M's floor (90): 89.5 rounds to S's edge.
    expect(rowByMeasure('women-tops', 'bust', 89.5)).toMatchObject({ index: 1, exact: false, distance: 0.5 });
  });

  it('clamps below the smallest and above the largest size', () => {
    expect(rowByMeasure('women-tops', 'bust', 60)).toMatchObject({ index: 0, exact: false });
    const top = rowByMeasure('women-tops', 'bust', 140);
    expect(top).toMatchObject({ index: 5, exact: false });
    expect(top!.toNext).toBeNull();
  });

  it('returns null when a measurement is missing for the garment', () => {
    expect(rowByMeasure('men-tops', 'bust', 95)).toBeNull();
    expect(rowByMeasure('women-tops', 'chest', 95)).toBeNull();
  });

  it('reads the waist of a jeans size', () => {
    const match = rowByMeasure('women-bottoms', 'waist', 75);
    expect(match).toMatchObject({ index: 4, exact: true });
    expect(measureRange('women-bottoms', 4, 'waist')).toEqual([74, 77]);
  });

  it('reports the distance to the next size as a positive number', () => {
    const match = rowByMeasure('women-tops', 'waist', 70)!;
    expect(match.index).toBe(2);
    expect(match.toNext).toBe(6); // next waist range starts at 76
  });
});

describe('units and parsing', () => {
  it('converts cm and inches both ways', () => {
    expect(cmToInch(84)).toBe(33.1);
    expect(inchToCm(33)).toBe(83.8);
    expect(cmToInch(inchToCm(30))).toBe(30);
  });

  it('parses plain, decimal and comma decimals', () => {
    expect(parseMeasure('84')).toBe(84);
    expect(parseMeasure('84.5')).toBe(84.5);
    expect(parseMeasure('84,5')).toBe(84.5);
    expect(parseMeasure(' 90 ')).toBe(90);
  });

  it('rejects text, zero, negatives and absurd values', () => {
    for (const raw of ['', 'abc', '0', '-5', '84cm', '1e3', '999', '84.555']) {
      expect(parseMeasure(raw), raw).toBeNull();
    }
  });

  it('formats a range, and a dash when absent', () => {
    expect(formatRange([84, 89])).toBe('84–89 cm');
    expect(formatRange(null)).toBe('—');
  });
});
