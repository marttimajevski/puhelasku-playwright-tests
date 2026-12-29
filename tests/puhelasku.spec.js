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

test('Kaikki sivut latautuvat virheettä (status 200) ja sisältävät canonical-tagin', async ({ page }) => {
  for (const path of ALL_PAGES) {
    const response = await page.goto(BASE_URL + path);
    expect(response.status()).toBe(200);
    const canonical = page.locator('link[rel="canonical"]');
    await expect(canonical).toHaveAttribute('href', BASE_URL + path);
  }
});

test('Uudelleenohjaus ohjaa ilman www-etuliitettä tulevan liikenteen https://www-osoitteeseen', async ({ page }) => {
  await page.goto('http://puhelasku.fi');
  expect(page.url()).toBe(BASE_URL + '/');
});

test('Etusivulta on suora linkki PuheLasku-sivulle', async ({ page }) => {
  await page.goto(BASE_URL + '/');
  const link = page.locator('a[href="puhelasku.html"]:visible').first();
  await expect(link).toBeVisible();
});

test('Kaikkien sivujen sisäiset linkit palauttavat statuskoodin 200', async ({ page, request }) => {
  for (const path of ALL_PAGES) {
    await page.goto(BASE_URL + path);
    const links = await page.locator('a[href]').evaluateAll((anchors) => {
      const origin = window.location.origin;
      return [...new Set(anchors
        .map((anchor) => new URL(anchor.href, origin))
        .filter((url) => url.origin === origin)
        .map((url) => {
          url.hash = '';
          return url.href;
        }))];
    });

    for (const url of links) {
      const response = await request.get(url);
      expect(response.status(), `Sivun ${path} sisäinen linkki ${url}`).toBe(200);
    }
  }
});

test('Jokaisella sivulla on uniikki title ja meta description', async ({ page }) => {
  const titles = [];
  const descriptions = [];

  for (const path of ALL_PAGES) {
    await page.goto(BASE_URL + path);
    titles.push((await page.title()).trim());
    descriptions.push((await page.locator('meta[name="description"]').getAttribute('content') || '').trim());
  }

  expect(titles.every(Boolean), 'Jokaisella sivulla pitää olla title').toBe(true);
  expect(new Set(titles).size, 'Title-arvojen pitää olla uniikkeja').toBe(ALL_PAGES.length);
  expect(descriptions.every(Boolean), 'Jokaisella sivulla pitää olla meta description').toBe(true);
  expect(new Set(descriptions).size, 'Meta description -arvojen pitää olla uniikkeja').toBe(ALL_PAGES.length);
});

test('Kaikki sivujen kuvat latautuvat virheettä', async ({ page }) => {
  for (const path of ALL_PAGES) {
    await page.goto(BASE_URL + path);
    const images = await page.locator('img').all();

    for (const image of images) {
      await image.scrollIntoViewIfNeeded();
      await expect.poll(() => image.evaluate((element) => element.complete)).toBe(true);
      expect(
        await image.evaluate((element) => element.naturalWidth),
        `Kuva ei latautunut sivulla ${path}`
      ).toBeGreaterThan(0);
    }
  }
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
