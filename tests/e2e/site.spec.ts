import { expect, test } from '@playwright/test';

test('首页展示坐标专题与归档入口', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1').first()).toBeVisible();
  await expect(page.getByRole('main')).toBeVisible();
  await expect(page.locator('a[href="/posts/"]').first()).toBeVisible();
});

test('导航进入文章归档并按年份分组', async ({ page }) => {
  await page.goto('/');
  await page.locator('.site-nav').getByText('博客').click();
  await expect(page).toHaveURL(/\/posts\/$/);
  await expect(page.locator('h1')).toContainText('文章');
});

test('文章详情渲染正文、分类与标签', async ({ page }) => {
  await page.goto('/posts/coordinate-systems-guide/');
  await expect(page.locator('h1')).toContainText('坐标系');
  await expect(page.locator('article')).toBeVisible();
  await expect(page.locator('article')).toContainText('投影');
  await expect(page.locator('a[href^="/categories/"]').first()).toBeVisible();
  await expect(page.locator('article a[href^="/tags/"]').first()).toBeVisible();
});

test('标签聚合页可访问且包含文章', async ({ page }) => {
  await page.goto('/posts/coordinate-systems-guide/');
  await page.locator('a[href^="/tags/"]').first().click();
  await expect(page).toHaveURL(/\/tags\/[^/]+\//);
  await expect(page.locator('main')).toContainText('坐标系');
});

test('归档页筛选行进入分类聚合', async ({ page }) => {
  await page.goto('/posts/');
  await expect(page.locator('.archive-filters')).toBeVisible();
  await page.locator('.archive-filters a[href="/categories/gis/"]').click();
  await expect(page).toHaveURL(/\/categories\/gis\/$/);
});

test('分类总览与 GIS 分类聚合可用', async ({ page }) => {
  await page.goto('/categories/');
  await expect(page.locator('h1')).toContainText('分类');
  await page.getByRole('link', { name: 'GIS 与空间数据' }).first().click();
  await expect(page).toHaveURL(/\/categories\/gis\/$/);
  await expect(page.locator('main')).toContainText('坐标系');
});

test('未知路径展示 404 页', async ({ page }) => {
  await page.goto('/not-exist/');
  await expect(page.locator('body')).toContainText('这一页不存在');
  await expect(page.locator('a[href="/posts/"]').first()).toBeVisible();
});

test('移动视口无横向滚动', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);
});

test('窄屏文章的代码块不会撑宽页面', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/posts/astro-content-collections/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
