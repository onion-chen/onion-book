import { describe, expect, it } from 'vitest';
import {
  areaFromMap,
  formatScale,
  groundFromMap,
  gsdToScale,
  mapAreaFromGround,
  mapFromGround,
  naturalScale,
  scaleFromDistance,
} from '../../src/features/tools/map-ruler';

describe('距离换算', () => {
  it('1:10000 图上 3.2 厘米对应 320 米', () => {
    expect(groundFromMap(3.2, 10000)).toBeCloseTo(320, 9);
    expect(mapFromGround(320, 10000)).toBeCloseTo(3.2, 9);
  });

  it('由图距和实地距离反推比例尺', () => {
    expect(scaleFromDistance(10, 5000)).toBeCloseTo(50000, 9);
  });

  it('拒绝零值', () => {
    expect(() => scaleFromDistance(0, 100)).toThrow();
    expect(() => groundFromMap(10, 0)).toThrow();
  });
});

describe('面积换算', () => {
  it('1:10000 图上 1 平方厘米对应 1 公顷', () => {
    expect(areaFromMap(1, 10000)).toBeCloseTo(10000, 6);
    expect(mapAreaFromGround(10000, 10000)).toBeCloseTo(1, 9);
  });
});

describe('分辨率与比例尺', () => {
  it('0.2 米影像对应 1:2000', () => {
    expect(gsdToScale(0.2)).toBeCloseTo(2000, 9);
  });

  it('96 dpi 下 30 米像元的自然比例尺约 1:11 万', () => {
    expect(naturalScale(30, 96)).toBeCloseTo(113385.8, 0);
  });

  it('比例尺格式化', () => {
    expect(formatScale(50000)).toBe('1:50,000');
  });
});
