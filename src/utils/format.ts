export function formatDate(date: Date): string {
  return `${date.getFullYear()} 年 ${date.getMonth() + 1} 月 ${date.getDate()} 日`;
}

// 入参是统一序列的 0 基下标，编号从 No.001 开始展示。
export function toArchiveNumber(n: number): string {
  return `No.${String(n + 1).padStart(3, '0')}`;
}

export function toTagPath(tag: string): string {
  return `/tags/${encodeURIComponent(tag)}/`;
}
