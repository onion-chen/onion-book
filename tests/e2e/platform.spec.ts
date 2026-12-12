import { test, expect } from '@playwright/test';

test('拒绝复制时可手选先经后纬的结果', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: () => Promise.reject(new Error('拒绝复制')) },
    });
  });
  await page.goto('/tools/coordinate-check/');
  await page.locator('#pair').fill('39.9,116.4');
  await page.locator('select').selectOption('lat');
  await page.locator('.copy').click();
  await expect(page.locator('output')).toContainText('手动复制');
  await expect(page.locator('#pair')).toHaveValue('116.4, 39.9');
});

test('搜索模块不可用时仍可进入归档', async ({ page }) => {
  await page.route('**/pagefind/pagefind.js', route => route.abort());
  await page.goto('/search/?q=坐标');
  await expect(page.locator('#search-page-status')).toContainText('搜索暂不可用');
  await page.getByText('文章归档', { exact: true }).first().click();
  await expect(page).toHaveURL(/\/posts\/$/);
});

test('纯日期按上海零点发布', async ({ page }) => {
  await page.goto('/posts/');
  const first = page.locator('.entry').filter({ hasText: 'Astro 内容集合实战' }).locator('time');
  await expect(first).toHaveAttribute('datetime', '2026-11-17T16:00:00.000Z');
  await expect(first).toHaveText('2026 年 11 月 18 日');
});

test('从工程文章进入章节、工具和实验，再返回原文', async ({ page }) => {
  await page.goto('/');
  await page.getByText('阅读工程案例').click();
  await page.locator('.related a[href^="/learn/"]').click();
  await expect(page.locator('h1')).toHaveText('坐标顺序');
  await page.locator('.related a[href^="/tools/"]').click();
  await page.locator('#pair').fill('39.9,116.4');
  await expect(page.locator('.copy')).toBeDisabled();
  await page.locator('select').selectOption('lat');
  await expect(page.locator('output')).toContainText('116.4, 39.9');
  await page.locator('.related a[href^="/lab/"]').click();
  await page.locator('.swap').click();
  await expect(page.locator('#pair')).toHaveValue('60, 30');
  await page.locator('.reset').click();
  await expect(page.locator('#pair')).toHaveValue('30, 60');
  await page.locator('.related a[href^="/posts/"]').click();
  await expect(page).toHaveURL(/coordinate-systems-guide\/$/);
});

test('搜索可以限定栏目并恢复查询', async ({ page }) => {
  await page.goto('/search/?q=坐标');
  await page.locator('#scope').selectOption({label: '工具'});
  const results = page.locator('.search-results a');
  await expect(results).toHaveCount(1);
  await expect(results).toHaveAttribute('href', /tools\/coordinate-check/);
  await results.click();
  await page.goBack();
  await expect(page.locator('#scope')).toHaveValue('工具');
  await page.locator('#clear-search').click();
  await expect(page.locator('.search-results a[href*="/learn/"]').first()).toBeVisible();
});

test('地图只显示合法位置，输入不写入网址', async ({ page }) => {
  await page.goto('/');
  await page.locator('.swap').click();
  await expect(page.locator('output')).toContainText('越界');
  await expect(page.locator('.pin')).toHaveAttribute('visibility','hidden');
  await page.locator('#pair').fill('31, 32');
  await expect(page.locator('.pin')).toHaveAttribute('transform','translate(211 58)');
  await expect(page).toHaveURL(/\/$/);
});
