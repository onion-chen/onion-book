import { describe, expect, it } from 'vitest';
import { parseSheetCode, sheetIndex } from '../../src/features/tools/sheet-index';

describe('sheetIndex', () => {
  it('北京落在 J50 与 J50E001010', () => {
    const result = sheetIndex(116.391, 39.907);
    expect(result.million.code).toBe('J50');
    expect(result.sheets.find((sheet) => sheet.scale === '1:5 万')!.code).toBe('J50E001010');
    expect(result.million.bounds).toEqual({ west: 114, south: 36, east: 120, north: 40 });
  });

  it('广州落在 F49', () => {
    const result = sheetIndex(113.264, 23.129);
    expect(result.million.code).toBe('F49');
  });

  it('每个比例尺的图幅都包含原始点', () => {
    for (const [lon, lat] of [[116.391, 39.907], [113.264, 23.129], [87.617, 43.792]]) {
      const result = sheetIndex(lon, lat);
      for (const sheet of result.sheets) {
        expect(sheet.bounds.west).toBeLessThanOrEqual(lon);
        expect(sheet.bounds.east).toBeGreaterThan(lon);
        expect(sheet.bounds.south).toBeLessThanOrEqual(lat);
        expect(sheet.bounds.north).toBeGreaterThan(lat);
      }
    }
  });
});

describe('parseSheetCode', () => {
  it('反算 1:100 万图幅范围', () => {
    expect(parseSheetCode('j50').bounds).toEqual({ west: 114, south: 36, east: 120, north: 40 });
  });

  it('反算 1:5 万图幅范围并读回编号', () => {
    const parsed = parseSheetCode('J50E001010');
    expect(parsed.code).toBe('J50E001010');
    expect(parsed.bounds.west).toBeCloseTo(116.25, 9);
    expect(parsed.bounds.east).toBeCloseTo(116.5, 9);
    expect(parsed.bounds.north).toBeCloseTo(40, 9);
    expect(parsed.bounds.south).toBeCloseTo(40 - 1 / 6, 9);
  });

  it('拒绝越界行列号', () => {
    expect(() => parseSheetCode('J50E999001')).toThrow();
    expect(() => parseSheetCode('X50')).toThrow();
  });
});
