import { expect, test } from '@playwright/test';

test('搜索页命中结果并可打开文章', async ({ page }) => {
  await page.goto('/search/');
  await page.locator('#search-page-input').fill('投影');
  const first = page.locator('#search-page-results a').first();
  await expect(first).toBeVisible({ timeout: 5000 });
  await first.click();
  await expect(page).toHaveURL(/\/posts\//);
});

test('搜索无结果时展示空状态', async ({ page }) => {
  await page.goto('/search/');
  await page.locator('#search-page-input').fill('不存在的检索词xyzzy');
  await expect(page.locator('#search-page-status')).toContainText('未找到匹配文章', {
    timeout: 5000,
  });
});

test('搜索页常驻输入框提示最小长度', async ({ page }) => {
  await page.goto('/search/');
  await page.locator('#search-page-input').fill('投');
  await expect(page.locator('#search-page-status')).toContainText('至少 2 个字符');
});
