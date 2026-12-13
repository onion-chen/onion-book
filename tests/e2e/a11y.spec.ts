import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const pages = [
  { name: '首页', url: '/' },
  { name: '归档', url: '/posts/' },
  { name: '分类', url: '/categories/' },
  { name: '搜索页', url: '/search/' },
  { name: '知识库', url: '/learn/' },
  { name: '坐标换算', url: '/tools/coordinate-convert/' },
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

test('禁用 JavaScript 时工具说明可读', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/tools/coordinate-convert/');
  await expect(page.locator('h1')).toContainText('坐标批量转换');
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
