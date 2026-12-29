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
    ['http://puhelasku.fi', 'https://www.puhelasku.fi/'],
    ['https://puhelasku.fi', 'https://www.puhelasku.fi/'],
    ['http://www.puhelasku.fi', 'https://www.puhelasku.fi/'],
    ['https://puhelasku.fi/puhelasku.html', 'https://www.puhelasku.fi/puhelasku.html']
  ];

  for (const [source, destination] of redirects) {
    const response = await request.get(source);
    expect(response.status(), `Osoitteen ${source} lopullinen vastaus`).toBe(200);
    expect(response.url(), `Osoitteen ${source} lopullinen URL`).toBe(destination);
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

test('Mobiilinäkymässä sivuilla ei ole vaakasuuntaista vieritystä ja etusivun valikko avautuu', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 375, height: 812 } });
  const page = await context.newPage();

  try {
    for (const path of ALL_PAGES) {
      await page.goto(BASE_URL + path);
      const { scrollWidth, clientWidth } = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth
      }));

      expect(
        scrollWidth,
        `Sivulla ${path} on vaakasuuntaista ylivuotoa (${scrollWidth}px > ${clientWidth}px)`
      ).toBeLessThanOrEqual(clientWidth);
    }

    await page.goto(BASE_URL + '/');
    const menuButton = page.locator(
      'button[aria-label*="menu" i], button[aria-label*="valikko" i], ' +
      'button[title*="menu" i], button[title*="valikko" i], button[aria-controls], ' +
      'button[aria-expanded], button[class*="menu" i], button[id*="menu" i]'
    ).first();

    if (await menuButton.count()) {
      await expect(menuButton).toBeVisible();
      const controlledId = await menuButton.getAttribute('aria-controls');
      const hasExpandedState = await menuButton.getAttribute('aria-expanded') !== null;

      await menuButton.click();

      if (hasExpandedState) {
        await expect(menuButton).toHaveAttribute('aria-expanded', 'true');
      } else if (controlledId) {
        await expect(page.locator(`[id="${controlledId}"]`)).toBeVisible();
      } else {
        await expect(page.locator('nav:visible').first()).toBeVisible();
      }
    }
  } finally {
    await context.close();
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
