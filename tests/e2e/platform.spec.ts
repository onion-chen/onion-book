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

test('归档日期按上海时区显示', async ({ page }) => {
  await page.goto('/posts/');
  const times = page.locator('.entry time');
  test.skip(!await times.count(), '暂无公开文章');
  const date = new Date((await times.first().getAttribute('datetime'))!);
  const [y, m, d] = date.toLocaleDateString('zh-CN', { timeZone: 'Asia/Shanghai' }).split('/');
  await expect(times.first()).toHaveText(y + ' 年 ' + m + ' 月 ' + d + ' 日');
});

test('从首页进入工具和实验，再返回工具', async ({ page }) => {
  await page.goto('/');
  await page.getByText('检查经纬度').click();
  await expect(page.locator('h1')).toHaveText('经纬度检查');
  await page.locator('#pair').fill('39.9,116.4');
  await expect(page.locator('.copy')).toBeDisabled();
  await page.locator('select').selectOption('lat');
  await expect(page.locator('output')).toContainText('116.4, 39.9');
  await page.locator('.related a[href^="/lab/"]').click();
  await page.locator('.swap').click();
  await expect(page.locator('#pair')).toHaveValue('60, 30');
  await page.locator('.reset').click();
  await expect(page.locator('#pair')).toHaveValue('30, 60');
  await page.locator('.related a[href^="/tools/"]').click();
  await expect(page).toHaveURL(/tools\/coordinate-check\/$/);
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
  await expect(page.locator('.search-results a[href*="/lab/"]').first()).toBeVisible();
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
