const { test, expect } = require('@playwright/test');

test('PuheLasku etusivu ja hinnoittelu latautuvat oikein', async ({ page }) => {
  await page.goto('https://puhelasku.fi');

  // 1. Tarkistetaan että sivun otsikko sisältää PuheLasku-nimen
  await expect(page).toHaveTitle(/PuheLasku/);

  // 2. Tarkistetaan että perustajajäsenyyden hinta näkyy oikein
  await expect(page.getByText('24,90 € / kk')).toBeVisible();

  // 3. Tarkistetaan että 3 maksuttoman laskun/tarjouksen kokeilu näkyy
  await expect(page.getByText('Kokeile 3 laskua tai 3 tarjousta veloituksetta')).toBeVisible();
});
