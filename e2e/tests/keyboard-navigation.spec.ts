import { expect, test } from '@playwright/test';
import { resetDatabase, seedTodo, verifyStackHealth } from './helpers';

test.describe('Keyboard navigation', () => {
  test.beforeEach(async () => {
    await verifyStackHealth();
    await resetDatabase();
  });

  test('user can perform all actions via keyboard', async ({ page }) => {
    // Seed a todo via API so we have something to interact with
    await seedTodo('Existing todo');

    await page.goto('/');
    await expect(page.getByText('Existing todo')).toBeVisible();

    // Focus the input via Tab (keyboard-first approach per AC7)
    await page.keyboard.press('Tab');
    const input = page.getByRole('textbox');
    await expect(input).toBeFocused();
    await page.keyboard.type('Keyboard todo');
    await page.keyboard.press('Enter');
    await expect(page.getByText('Keyboard todo')).toBeVisible();

    // Tab to first toggle button (Existing todo — oldest first)
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: /toggle: existing todo/i })).toBeFocused();

    // Press Space to toggle
    await page.keyboard.press('Space');

    // Tab to delete button for Existing todo
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: /delete: existing todo/i })).toBeFocused();

    // Press Enter to delete
    await page.keyboard.press('Enter');
    await expect(page.getByText('Existing todo')).not.toBeVisible();

    // Verify focus management after delete — focus should move to a meaningful target
    const focused = page.locator(':focus');
    await expect(focused).not.toHaveCount(0);

    // Verify only Keyboard todo remains
    await expect(page.getByRole('listitem')).toHaveCount(1);
    await expect(page.getByText('Keyboard todo')).toBeVisible();
  });
});
