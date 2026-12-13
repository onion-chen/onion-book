import { describe, expect, it } from 'vitest';
import {
  batchConvert,
  formatDms,
  parseAngle,
  project,
  unproject,
  zoneInfo,
} from '../../src/features/tools/coordinate-convert';

describe('zoneInfo', () => {
  it('识别北京的 3 度带、6 度带与 UTM 带号', () => {
    expect(zoneInfo(116.391, 'gk3')).toEqual({ zone: 39, centralMeridian: 117 });
    expect(zoneInfo(116.391, 'gk6')).toEqual({ zone: 20, centralMeridian: 117 });
    expect(zoneInfo(116.391, 'utm')).toEqual({ zone: 50, centralMeridian: 117 });
  });

  it('识别广州的不同中央经线', () => {
    expect(zoneInfo(113.264, 'gk6')).toEqual({ zone: 19, centralMeridian: 111 });
    expect(zoneInfo(113.264, 'gk3')).toEqual({ zone: 38, centralMeridian: 114 });
  });
});

describe('project / unproject', () => {
  it('中央经线上的东坐标为 500000', () => {
    const point = project(117, 39.907, 'gk3');
    expect(point.east).toBeCloseTo(500000, 6);
    expect(point.north).toBeGreaterThan(4400000);
    expect(point.north).toBeLessThan(4450000);
  });

  it('高斯正反算可以往返', () => {
    for (const kind of ['gk3', 'gk6', 'utm'] as const) {
      const projected = project(116.391, 39.907, kind);
      const back = unproject(projected.north, projected.east, kind, projected.zone);
      expect(back.lon).toBeCloseTo(116.391, 9);
      expect(back.lat).toBeCloseTo(39.907, 9);
    }
  });

  it('自动去掉 8 位带号前缀', () => {
    const plain = project(116.391, 39.907, 'gk3');
    const prefixed = unproject(plain.north, plain.east + 39000000, 'gk3', 39);
    expect(prefixed.lon).toBeCloseTo(116.391, 9);
    expect(prefixed.lat).toBeCloseTo(39.907, 9);
  });

  it('拒绝非法纬度', () => {
    expect(() => project(116, 90, 'gk3')).toThrow('纬度');
  });
});

describe('parseAngle / formatDms', () => {
  it('解析十进制度与度分秒', () => {
    expect(parseAngle('116.391')).toBeCloseTo(116.391, 9);
    expect(parseAngle('116°23′28″E')).toBeCloseTo(116.391111, 6);
    expect(parseAngle('39 54 25 N')).toBeCloseTo(39.906944, 5);
    expect(parseAngle('33°51′S')).toBeCloseTo(-33.85, 6);
    expect(parseAngle('116°61′')).toBeNull();
    expect(parseAngle('abc')).toBeNull();
  });

  it('输出度分秒并保留方向', () => {
    expect(formatDms(116.391111, 'lon')).toBe('116°23′28″E');
    expect(formatDms(-33.8688, 'lat')).toBe('33°52′08″S');
  });
});

describe('batchConvert', () => {
  it('跳过表头、转换有效行并报告错误行', () => {
    const { rows, errors } = batchConvert('lon,lat\n116.391,39.907\nabc,39\n117,40', 'gk3');
    expect(rows).toHaveLength(2);
    expect(rows[0].zone).toBe(39);
    expect(rows[1].east).toBeCloseTo(500000, 6);
    expect(errors).toEqual([{ line: 3, message: '经纬度无法解析' }]);
  });
});
