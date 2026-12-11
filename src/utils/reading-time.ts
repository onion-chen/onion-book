const CJK_PATTERN = /[\u3400-\u4DBF\u4E00-\u9FFF]/g;

export function readingTime(text: string): number {
  const cjk = text.match(CJK_PATTERN)?.length ?? 0;
  const words = text
    .replace(CJK_PATTERN, ' ')
    .trim()
    .split(/\s+/)
    .filter((word) => word.length > 0).length;

  return Math.max(1, Math.ceil(cjk / 300 + words / 200));
}
