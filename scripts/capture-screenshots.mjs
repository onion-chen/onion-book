import { mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';

const BASE = process.argv[2] ?? 'http://localhost:4321';
const OUT = 'docs/screenshots';
mkdirSync(OUT, { recursive: true });

async function ready() {
  for (let i = 0; i < 60; i++) {
    try {
      const res = await fetch(BASE + '/');
      if (res.ok) return;
    } catch {
      // server not up yet
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error('preview server not ready');
}

await ready();
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

for (const [name, url] of [
  ['home', '/'],
  ['archive', '/posts/'],
  ['article', '/posts/coordinate-systems-guide/'],
  ['search', '/search/?q=坐标'],
  ['lesson', '/learn/coordinates/order/'],
  ['tool', '/tools/coordinate-check/'],
  ['lab', '/lab/axis-swap/'],
]) {
  await page.goto(BASE + url, { waitUntil: 'networkidle' });
  await page.screenshot({ path: `${OUT}/${name}-desktop.png` });
}

await page.goto(BASE + '/', { waitUntil: 'networkidle' });
await page.locator('.feed').scrollIntoViewIfNeeded();
await page.screenshot({ path: `${OUT}/home-notes.png` });

await page.setViewportSize({ width: 390, height: 844 });
await page.goto(BASE + '/', { waitUntil: 'networkidle' });
await page.screenshot({ path: `${OUT}/home-mobile.png` });

await browser.close();
console.log('screenshots written to ' + OUT);
