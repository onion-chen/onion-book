import { expect, test } from '@playwright/test';

test('坐标转换支持正向、反向与批量', async ({ page }) => {
  await page.goto('/tools/coordinate-convert/');
  await expect(page.locator('#cc-output')).toContainText('带号：39');
  await expect(page.locator('#cc-output')).toContainText('中央经线：117.000000°');

  await page.locator('#cc-direction').selectOption('inverse');
  await page.locator('#cc-north').fill('4420000');
  await page.locator('#cc-east').fill('500000');
  await page.locator('#cc-run').click();
  await expect(page.locator('#cc-output')).toContainText('经度：117.000000°');
  await expect(page.locator('#cc-output')).toContainText('纬度：39.');

  await page.locator('#cc-batch-run').click();
  await expect(page.locator('#cc-batch-out')).toHaveValue(/lon,lat,zone,centralMeridian,north,east\n116\.391,39\.907,39,117,/);
  await expect(page.locator('#cc-batch-status')).toContainText('转换 2 行');
});

test('图幅号计算与反查', async ({ page }) => {
  await page.goto('/tools/sheet-index/');
  await expect(page.locator('#si-rows tr')).toHaveCount(6);
  await expect(page.locator('#si-rows')).toContainText('J50E001010');
  await expect(page.locator('#si-million')).toContainText('J50');

  await page.locator('#si-parse').click();
  await expect(page.locator('#si-parse-out')).toContainText('116°15′00″E');
  await expect(page.locator('#si-parse-out')).toContainText('116°30′00″E');
});

test('地图算尺完成距离、面积与分辨率换算', async ({ page }) => {
  await page.goto('/tools/map-ruler/');
  await page.locator('#mr-to-ground').click();
  await expect(page.locator('#mr-ground')).toHaveValue('320');
  await expect(page.locator('#mr-status')).toContainText('320 米');

  await page.locator('#ma-to-ground').click();
  await expect(page.locator('#ma-ground')).toHaveValue('10,000');
  await expect(page.locator('#ma-status')).toContainText('1 公顷');

  await page.locator('#mi-run').click();
  await expect(page.locator('#mi-status')).toContainText('1:2,000');
});

test('工具索引按顺序列出三件测算工具', async ({ page }) => {
  await page.goto('/tools/');
  const links = page.locator('.taxonomy-list a');
  await expect(links).toHaveCount(3);
  await expect(links.nth(0)).toContainText('坐标批量转换');
  await expect(links.nth(1)).toContainText('图幅号计算');
  await expect(links.nth(2)).toContainText('地图算尺');
});
