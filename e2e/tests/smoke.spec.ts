import { expect, test } from '@playwright/test';
import { resetDatabase, verifyStackHealth } from './helpers';

test('app loads successfully', async ({ page }) => {
  await verifyStackHealth();
  await resetDatabase();
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /todo app/i })).toBeVisible();
  await expect(page.getByRole('textbox')).toBeVisible();
});
