import { expect, test } from '@playwright/test';
import { resetDatabase, verifyStackHealth } from './helpers';

test.describe('Error recovery', () => {
  test.beforeEach(async () => {
    await verifyStackHealth();
    await resetDatabase();
  });

  test('user can recover from API failure', async ({ page }) => {
    // Intercept API calls to simulate network failure
    await page.route('**/api/todos', (route) => route.abort('connectionrefused'));

    await page.goto('/');

    // Verify error state appears
    await expect(page.getByRole('alert')).toBeVisible();
    await expect(page.getByRole('button', { name: /try again/i })).toBeVisible();

    // Remove intercept to allow retry
    await page.unroute('**/api/todos');

    // Click retry
    await page.getByRole('button', { name: /try again/i }).click();

    // Verify error state disappears and content loads (empty state = successful fetch)
    await expect(page.getByRole('alert')).not.toBeVisible();
    await expect(page.getByText(/what do you need to do/i)).toBeVisible();
  });
});
