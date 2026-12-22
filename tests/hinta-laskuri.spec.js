const { test, expect } = require('@playwright/test');

test('ALV 25,5 % mainitaan puhelasku.fi-sivulla', async ({ page }) => {
  await page.goto('https://puhelasku.fi');

  await expect(page.locator('body')).toContainText(/ALV\s*25,5\s*%/);
});
