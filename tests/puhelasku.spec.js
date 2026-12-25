const { test, expect } = require('@playwright/test');

const BASE_URL = 'https://www.puhelasku.fi';
const ALL_PAGES = [
  '/',
  '/puhelasku.html',
  '/tarjoukset.html',
  '/hinta-arvio.html',
  '/tietosuoja.html',
  '/dpa.html',
  '/kayttoehdot.html'
];

test('Kaikki sivut latautuvat virheettä (status 200)', async ({ page }) => {
  for (const path of ALL_PAGES) {
    const response = await page.goto(BASE_URL + path);
    expect(response.status()).toBe(200);
  }
});

test('Etusivulta on suora linkki PuheLasku-sivulle', async ({ page }) => {
  await page.goto(BASE_URL + '/');
  const link = page.locator('a[href="puhelasku.html"]:visible').first();
  await expect(link).toBeVisible();
});

test('Älykäs nappi antaa web-testilinkin tietokoneen selaimessa', async ({ page }) => {
  await page.goto(BASE_URL + '/');
  const btn = page.locator('.smart-test-link').first();
  await expect(btn).toHaveAttribute('href', 'https://play.google.com/apps/testing/com.emergent.puhelaskumvp.uv866t');
});

test('Älykäs nappi antaa Play Kauppa -linkin Android-laitteella', async ({ browser }) => {
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36'
  });
  const page = await context.newPage();
  await page.goto(BASE_URL + '/');
  const btn = page.locator('.smart-test-link').first();
  await expect(btn).toHaveAttribute('href', 'https://play.google.com/store/apps/details?id=com.emergent.puhelaskumvp.uv866t');
  await context.close();
});
