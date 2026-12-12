import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const pages = [
  { name: '首页', url: '/' },
  { name: '归档', url: '/posts/' },
  { name: '文章', url: '/posts/coordinate-systems-guide/' },
  { name: '搜索页', url: '/search/' },
  { name: '知识库', url: '/learn/coordinates/order/' },
  { name: '检查工具', url: '/tools/coordinate-check/' },
  { name: '坐标实验', url: '/lab/axis-swap/' },
];

for (const target of pages) {
  test(`${target.name}无 serious 与 critical 可访问性违规`, async ({ page }) => {
    await page.goto(target.url);
    await page.evaluate(async () => {
      await Promise.all(document.getAnimations().map((animation) => animation.finished));
    });
    const results = await new AxeBuilder({ page }).analyze();
    const blocking = results.violations.filter(
      (v) => v.impact === 'serious' || v.impact === 'critical',
    );
    expect(blocking).toEqual([]);
  });
}

test('禁用 JavaScript 时文章内容可读', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/posts/coordinate-systems-guide/');
  await expect(page.locator('h1')).toContainText('坐标系');
  await expect(page.locator('article')).toBeVisible();
  await context.close();
});

test('禁用 JavaScript 时搜索页给出归档入口', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/search/');
  await expect(page.locator('body')).toContainText('归档');
  await context.close();
});
