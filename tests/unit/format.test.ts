import { describe, expect, it } from 'vitest';
import { formatDate, toArchiveNumber, toTagPath } from '../../src/utils/format';

describe('formatDate', () => {
  it('输出中文年月日格式', () => {
    expect(formatDate(new Date(2026, 11, 11))).toBe('2026 年 12 月 11 日');
  });
});

describe('toArchiveNumber', () => {
  it('编号从 No.001 开始', () => {
    expect(toArchiveNumber(0)).toBe('No.001');
  });

  it('三位补零', () => {
    expect(toArchiveNumber(11)).toBe('No.012');
  });
});

describe('toTagPath', () => {
  it('中文标签生成百分号编码路径', () => {
    expect(toTagPath('坐标系')).toBe('/tags/' + encodeURIComponent('坐标系') + '/');
  });
});
