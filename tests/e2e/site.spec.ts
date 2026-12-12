import { expect, test, type Page } from '@playwright/test';

async function openArticle(page: Page) {
  await page.goto('/posts/');
  const link = page.locator('.entry__title').first();
  test.skip(!await link.count(), '暂无公开文章');
  await link.click();
}

test('文章右侧目录可跳转，窄屏可展开', async ({ page }) => {
  await openArticle(page);
  test.skip(!await page.locator('.post-toc a').count(), '当前文章无二级标题');
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 700 });
    const toc = page.getByRole('navigation', { name: '文章目录' });
    if (width === 390) {
      await page.getByText('文章目录', { exact: true }).filter({ visible: true }).click();
    } else {
      const body = await page.locator('.article-prose').boundingBox();
      expect((await toc.boundingBox())!.x).toBeGreaterThan(body!.x + body!.width);
    }
    const title = await toc.getByRole('link').first().innerText();
    await toc.getByRole('link').first().click();
    await expect(page.locator('h2:target')).toHaveText(title);
    await expect(page.locator('h2:target')).toBeInViewport();
    if (width === 1280) await expect(toc).toBeInViewport();
    await page.goBack();
  }
});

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
  if (await page.locator('.entry').count()) {
    await expect(page.locator('.year-group').first()).toBeVisible();
  } else {
    await expect(page.getByText('暂无已发布文章')).toBeVisible();
    await expect(page.locator('.archive-filters')).toHaveCount(0);
  }
});

test('文章详情渲染正文、分类与标签', async ({ page }) => {
  await openArticle(page);
  await expect(page.locator('h1')).toBeVisible();
  await expect(page.locator('article')).toBeVisible();
  await expect(page.locator('.article-prose')).toBeVisible();
  await expect(page.locator('a[href^="/categories/"]').first()).toBeVisible();

});

for (const section of ['tags', 'categories']) {
  test(`${section} 只展示已使用的条目`, async ({ page }) => {
    await page.goto('/posts/');
    const links = page.locator(`.archive-filters a[href^="/${section}/"]:not(.filter-all)`);
    const count = await links.count();
    await page.goto('/' + section + '/');
    await expect(page.locator('.taxonomy-list a')).toHaveCount(count);
    if (count === 0) await expect(page.locator('main')).toContainText('暂无');
  });
}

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
  await openArticle(page);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test('归档从新到旧倒序编号，分类和标签保留原编号', async ({ page }) => {
  await page.goto('/posts/');
  const rows = () => page.locator('.entry').evaluateAll(items => items.map(item => ({
    href: item.querySelector('a')!.getAttribute('href'),
    number: item.querySelector('.entry__no')!.textContent,
  })));
  const all = await rows();
  test.skip(!all.length, '暂无公开文章');
  expect(all.map(row => row.number)).toEqual(all.map((_, i) => 'No.' + String(all.length - i).padStart(3, '0')));
  const urls = await page.locator('.archive-filters a:not(.filter-all)').evaluateAll(links => links.map(a => a.getAttribute('href')!));
  for (const url of urls) {
    await page.goto(url);
    const filtered = await rows();
    expect(filtered.length).toBeGreaterThan(0);
    for (const item of filtered) expect(all).toContainEqual(item);
  }
});

test('顶部栏滚动后保持冻结', async ({ page }) => {
  await page.goto('/posts/common-vector-formats/');
  await page.evaluate(() => window.scrollTo(0, 800));
  await page.waitForTimeout(120);
  const box = await page.locator('.site-head').boundingBox();
  expect(Math.round(box?.y ?? -1)).toBe(0);
});

test('页头 GitHub 图标与滚动出现的回到顶部', async ({ page }) => {
  await page.goto('/posts/common-vector-formats/');
  const github = page.locator('.site-head__github');
  await expect(github).toBeVisible();
  await expect(github.locator('svg')).toBeVisible();
  await expect(github).toHaveAttribute('href', 'https://github.com/onion-chen/onion-book');

  const top = page.locator('[data-to-top]');
  await expect(top).toBeHidden();
  await page.evaluate(() => window.scrollTo(0, 600));
  await expect(top).toBeVisible();
  await expect(top).toHaveAttribute('href', '#content');

  await expect(
    page.locator('.site-footer a[href="https://github.com/onion-chen/onion-book"]'),
  ).toBeVisible();
});
