import { expect, test } from '@playwright/test';

test('栏目选择与关键词同排，单字提示仅出现一次', async ({ page }) => {
  await page.goto('/search/?q=上');
  for (const width of [1054, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    const input = await page.locator('#search-page-input').boundingBox();
    const scope = await page.locator('#scope').boundingBox();
    expect(Math.abs(input!.y + input!.height / 2 - scope!.y - scope!.height / 2)).toBeLessThan(2);
    expect(scope!.x + scope!.width).toBeLessThanOrEqual(width);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
  await expect(page.getByText('输入至少 2 个字符')).toHaveCount(1);
});

test('搜索页命中结果并可打开内容', async ({ page }) => {
  await page.goto('/search/');
  await page.locator('#search-page-input').fill('经纬度');
  const first = page.locator('#search-page-results a').first();
  await expect(first).toBeVisible({ timeout: 5000 });
  await first.click();
  await expect(page).toHaveURL(/\/(learn|lab|tools|posts)\//);
});

test('搜索无结果时展示空状态', async ({ page }) => {
  await page.goto('/search/');
  await page.locator('#search-page-input').fill('"xyzzyq987654321"');
  await expect(page.locator('#search-page-status')).toContainText('未找到匹配内容', {
    timeout: 5000,
  });
});

test('页头搜索跳转结果页并自动检索', async ({ page }) => {
  await page.goto('/');
  const box = page.locator('.header-search input');
  await box.fill('经纬度');
  await box.press('Enter');
  await expect(page).toHaveURL(/\/search\/\?q=/);
  await expect(page.locator('#search-page-input')).toHaveValue('经纬度');
  await expect(page.locator('#search-page-results a').first()).toBeVisible({ timeout: 5000 });
});

test('搜索页常驻输入框提示最小长度', async ({ page }) => {
  await page.goto('/search/');
  await page.locator('#search-page-input').fill('投');
  await expect(page.locator('#search-page-status')).toContainText('至少 2 个字符');
});
