const { test, expect } = require('@playwright/test');

test('Reunatapaus: tyhjän palautelomakkeen lähetys estetään', async ({ page }) => {
  await page.goto('https://www.puhelasku.fi/puhelasku.html');
  const lahetaNappi = page.getByRole('button', { name: 'Lähetä viesti' });
  await lahetaNappi.scrollIntoViewIfNeeded();
  await lahetaNappi.click();
  await expect(page.locator('#formOk')).toBeHidden();
});
