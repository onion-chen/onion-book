import { gzipSync } from 'node:zlib';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const DIST = 'dist';
const targets = [
  ...readdirSync(join(DIST, 'posts'), { withFileTypes: true })
    .filter(entry => entry.isDirectory())
    .map(entry => ({ page: 'posts/' + entry.name + '/index.html', limit: 8 * 1024, label: entry.name })),
  { page: 'tools/coordinate-convert/index.html', limit: 6 * 1024, label: '坐标转换' },
  { page: 'tools/sheet-index/index.html', limit: 6 * 1024, label: '图幅号' },
  { page: 'tools/map-ruler/index.html', limit: 6 * 1024, label: '地图算尺' },
  { page: 'search/index.html', limit: 16 * 1024, label: '搜索页初始' },
];

function jsBudget(htmlPath) {
  const html = readFileSync(join(DIST, htmlPath), 'utf8');
  let total = 0;
  const inline = [];
  for (const match of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) {
    const attrs = match[1];
    const body = match[2];
    const src = /src="([^"]+)"/.exec(attrs)?.[1];
    if (src) {
      const file = join(DIST, src.replace(/^\//, ''));
      total += gzipSync(readFileSync(file)).length;
    } else if (body.trim()) {
      inline.push(body);
    }
  }
  if (inline.length) {
    total += gzipSync(inline.join('\n')).length;
  }
  return total;
}

let failed = false;
for (const t of targets) {
  const size = jsBudget(t.page);
  const kb = (size / 1024).toFixed(2);
  const limitKb = (t.limit / 1024).toFixed(0);
  const ok = size <= t.limit;
  console.log(`${t.label} 初始 JS：${kb} KB（gzip），预算 ${limitKb} KB —— ${ok ? 'PASS' : 'FAIL'}`);
  if (!ok) failed = true;
}
process.exit(failed ? 1 : 0);
