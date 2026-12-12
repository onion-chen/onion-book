const calendar = new Intl.DateTimeFormat('zh-CN', { timeZone: 'Asia/Shanghai' });

export function siteDate(date: Date) {
  return Object.fromEntries(calendar.formatToParts(date).map(part => [part.type, part.value]));
}

export function formatDate(date: Date): string {
  const { year, month, day } = siteDate(date);
  return `${year} 年 ${month} 月 ${day} 日`;
}

// 入参是统一序列的 0 基下标，编号从 No.001 开始展示。
export function toArchiveNumber(n: number): string {
  return `No.${String(n + 1).padStart(3, '0')}`;
}

export function toTagPath(tag: string): string {
  return `/tags/${encodeURIComponent(tag)}/`;
}
