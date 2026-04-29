import { expect, test } from '@playwright/test';
import { resetDatabase, seedTodo, verifyStackHealth } from './helpers';

test.describe('Responsive viewports', () => {
  test.beforeEach(async () => {
    await verifyStackHealth();
    await resetDatabase();
  });

  test('app works on mobile viewport (375px)', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });

    await seedTodo('Mobile todo');
    await page.goto('/');
    await expect(page.getByText('Mobile todo')).toBeVisible();

    // Add a todo on mobile
    const input = page.getByRole('textbox');
    await input.fill('Mobile added');
    await input.press('Enter');
    await expect(page.getByText('Mobile added')).toBeVisible();

    // Delete button should be visible on mobile (always visible, no hover needed)
    const deleteButton = page.getByRole('button', { name: /delete: mobile todo/i });
    await expect(deleteButton).toBeVisible();

    // Toggle the todo
    await page.getByRole('button', { name: /toggle: mobile todo/i }).click();

    // Delete the todo
    await deleteButton.click();
    await expect(page.getByText('Mobile todo')).not.toBeVisible();
  });

  test('app works on desktop viewport (1024px)', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 768 });

    await seedTodo('Desktop todo');
    await page.goto('/');
    await expect(page.getByText('Desktop todo')).toBeVisible();

    // Add a todo on desktop
    const input = page.getByRole('textbox');
    await input.fill('Desktop added');
    await input.press('Enter');
    await expect(page.getByText('Desktop added')).toBeVisible();

    // Hover the todo card to reveal delete button (desktop behavior)
    const todoCard = page.getByRole('listitem').filter({ hasText: 'Desktop todo' });

    // Delete button should be hidden before hover on desktop
    const deleteButton = page.getByRole('button', { name: /delete: desktop todo/i });
    await expect(deleteButton).not.toBeVisible();

    await todoCard.hover();

    // Delete button should be visible after hover
    await expect(deleteButton).toBeVisible();

    // Toggle the todo
    await page.getByRole('button', { name: /toggle: desktop todo/i }).click();

    // Delete the todo
    await deleteButton.click();
    await expect(page.getByText('Desktop todo')).not.toBeVisible();
  });
});
