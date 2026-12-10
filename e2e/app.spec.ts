import { expect, test } from '@playwright/test';

test('opens the compass as start page', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/tabs\/compass$/);
  await expect(page.locator('ion-tab-bar')).toContainText('Kompass');
  await expect(page.locator('ion-tab-bar')).toContainText('Meine Erinnerungen');
  await expect(page.locator('ion-tab-bar')).toContainText('Einstellungen');
});
