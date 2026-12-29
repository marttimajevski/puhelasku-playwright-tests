const { test, expect } = require('@playwright/test');

const BASE_URL = 'https://www.puhelasku.fi';
const checkedUrls = new Set();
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

test('Uudelleenohjaus ohjaa suoraan vastaavaan HTTPS-osoitteeseen', async ({ request }) => {
  const redirects = [
    ['http://puhelasku.fi', BASE_URL + '/'],
    ['https://puhelasku.fi', BASE_URL + '/'],
    ['http://www.puhelasku.fi', BASE_URL + '/'],
    ['https://puhelasku.fi/puhelasku.html', BASE_URL + '/puhelasku.html']
  ];

  for (const [source, destination] of redirects) {
    const response = await request.get(source, { maxRedirects: 0 });
    expect(response.status(), `Osoite ${source} ei palauttanut uudelleenohjausta`).toBeGreaterThanOrEqual(300);
    expect(response.status(), `Osoitteen ${source} vastaus ei ollut uudelleenohjaus`).toBeLessThan(400);
    expect(new URL(response.headers().location, source).href).toBe(destination);
  }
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
      if (checkedUrls.has(url)) {
        continue;
      }

      checkedUrls.add(url);
      const response = await request.get(url);
      expect(response.status(), `Sivun ${path} sisäinen linkki ${url}`).toBe(200);
    }
  }
});

test('Jokaisella sivulla on uniikki title ja meta description', async ({ page }) => {
  const seenTitles = new Map();
  const seenDescriptions = new Map();

  for (const path of ALL_PAGES) {
    await page.goto(BASE_URL + path);
    const title = (await page.title()).trim();
    const description = (await page.locator('meta[name="description"]').getAttribute('content') || '').trim();

    expect(title, `Sivulta ${path} puuttuu title`).toBeTruthy();
    expect(
      seenTitles.has(title),
      `Sivulla ${path} on sama title kuin sivulla ${seenTitles.get(title)}`
    ).toBe(false);
    seenTitles.set(title, path);

    expect(description, `Sivulta ${path} puuttuu meta description`).toBeTruthy();
    expect(
      seenDescriptions.has(description),
      `Sivulla ${path} on sama meta description kuin sivulla ${seenDescriptions.get(description)}`
    ).toBe(false);
    seenDescriptions.set(description, path);
  }
});

test('Kaikki sivujen kuvat latautuvat virheettä', async ({ page }) => {
  for (const path of ALL_PAGES) {
    await page.goto(BASE_URL + path);
    const images = await page.locator('img').all();

    for (const image of images) {
      await image.scrollIntoViewIfNeeded();
      const src = await image.getAttribute('src');
      const errorMessage = `Kuva ${src} ei latautunut sivulla ${path}`;
      await expect.poll(
        () => image.evaluate((element) => element.complete),
        { message: errorMessage }
      ).toBe(true);
      expect(
        await image.evaluate((element) => element.naturalWidth),
        errorMessage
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
