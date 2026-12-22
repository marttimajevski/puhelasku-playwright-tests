const { test, expect } = require('@playwright/test');

test('Reunatapaus: tyhjän palautelomakkeen lähetys estetään', async ({ page }) => {
  await page.goto('https://puhelasku.fi');

  // 1. Etsitään palautelomakkeen lähetyspainike ja klikataan sitä täyttämättä pakollista viestiä
  const lahetaNappi = page.getByRole('button', { name: 'Lähetä palaute tekijälle' });
  await lahetaNappi.scrollIntoViewIfNeeded();
  await lahetaNappi.click();

  // 2. Varmistetaan, että lomake ei mennyt läpi (kiitosviesti ei tule näkyviin)
  await expect(page.getByText('Kiitos viestistäsi!')).not.toBeVisible();

  // 3. Varmistetaan, että lähetyspainike on edelleen näkyvissä lomakkeella
  await expect(lahetaNappi).toBeVisible();
});
