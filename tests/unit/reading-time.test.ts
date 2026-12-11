import { describe, expect, it } from 'vitest';
import { readingTime } from '../../src/utils/reading-time';

describe('readingTime', () => {
  it('600 个汉字返回 2 分钟', () => {
    expect(readingTime('字'.repeat(600))).toBe(2);
  });

  it('400 个英文词返回 2 分钟', () => {
    const text = Array.from({ length: 400 }, () => 'word').join(' ');
    expect(readingTime(text)).toBe(2);
  });

  it('300 个汉字加 200 个英文词返回 2 分钟', () => {
    const text = '字'.repeat(300) + ' ' + Array.from({ length: 200 }, () => 'word').join(' ');
    expect(readingTime(text)).toBe(2);
  });

  it('空文本返回 1 分钟', () => {
    expect(readingTime('')).toBe(1);
  });

  it('极短文本返回 1 分钟', () => {
    expect(readingTime('字'.repeat(10))).toBe(1);
  });
});
