import { expect, test } from '@playwright/test';
import { resetDatabase, verifyStackHealth } from './helpers';

test.describe('Todo CRUD', () => {
  test.beforeEach(async () => {
    await verifyStackHealth();
    await resetDatabase();
  });

  test('user can add, complete, and delete a todo', async ({ page }) => {
    await page.goto('/');

    // Add a todo
    const input = page.getByRole('textbox');
    await input.fill('Buy groceries');
    await input.press('Enter');

    // Verify todo appears
    await expect(page.getByText('Buy groceries')).toBeVisible();

    // Toggle complete
    const checkbox = page.getByRole('button', { name: /toggle: buy groceries/i });
    await checkbox.click();

    // Verify strikethrough on completed todo text
    const todoText = page.getByText('Buy groceries');
    await expect(todoText).toHaveCSS('text-decoration-line', 'line-through');

    // Delete the todo
    const deleteButton = page.getByRole('button', { name: /delete: buy groceries/i });
    await deleteButton.click();

    // Verify todo is gone and empty state shows
    await expect(page.getByText('Buy groceries')).not.toBeVisible();
    await expect(page.getByText(/what do you need to do/i)).toBeVisible();
  });

  test('user can manage multiple todos', async ({ page }) => {
    await page.goto('/');

    const input = page.getByRole('textbox');

    // Add 3 todos, waiting for each to appear
    await input.fill('First');
    await input.press('Enter');
    await expect(page.getByText('First')).toBeVisible();
    await input.fill('Second');
    await input.press('Enter');
    await expect(page.getByText('Second')).toBeVisible();
    await input.fill('Third');
    await input.press('Enter');
    await expect(page.getByText('Third')).toBeVisible();

    // Verify order (oldest first)
    const items = page.getByRole('listitem');
    await expect(items).toHaveCount(3);
    await expect(items.nth(0)).toContainText('First');
    await expect(items.nth(1)).toContainText('Second');
    await expect(items.nth(2)).toContainText('Third');

    // Toggle middle one
    await page.getByRole('button', { name: /toggle: second/i }).click();

    // Delete first one
    await page.getByRole('button', { name: /delete: first/i }).click();

    // Verify remaining: Second (completed), Third (active)
    const remaining = page.getByRole('listitem');
    await expect(remaining).toHaveCount(2);
    await expect(remaining.nth(0)).toContainText('Second');
    await expect(remaining.nth(1)).toContainText('Third');
  });

  test('empty input does not create a todo', async ({ page }) => {
    let apiCalled = false;
    await page.route('**/api/todos', (route) => {
      if (route.request().method() === 'POST') {
        apiCalled = true;
      }
      route.continue();
    });

    await page.goto('/');

    const input = page.getByRole('textbox');

    // Press Enter with empty input
    await input.press('Enter');

    // Verify no todo appears - empty state still shown
    await expect(page.getByText(/what do you need to do/i)).toBeVisible();
    expect(apiCalled).toBe(false);

    // Type whitespace only
    await input.fill('   ');
    await input.press('Enter');

    // Verify still no todo created
    await expect(page.getByText(/what do you need to do/i)).toBeVisible();
    expect(apiCalled).toBe(false);
  });

  test('todos persist across page refresh', async ({ page }) => {
    await page.goto('/');

    // Add a todo and wait for server confirmation
    const input = page.getByRole('textbox');
    await input.fill('Remember me');
    const responsePromise = page.waitForResponse((resp) => resp.url().includes('/api/todos') && resp.request().method() === 'POST' && resp.status() === 201);
    await input.press('Enter');
    await responsePromise;
    await expect(page.getByText('Remember me')).toBeVisible();

    // Refresh the page
    await page.reload();

    // Verify todo still present after reload
    await expect(page.getByText('Remember me')).toBeVisible();

    // Delete the todo to complete CRUD lifecycle
    const deleteButton = page.getByRole('button', { name: /delete: remember me/i });
    await deleteButton.click();

    // Verify todo is removed and empty state shows
    await expect(page.getByText('Remember me')).not.toBeVisible();
    await expect(page.getByText(/what do you need to do/i)).toBeVisible();
  });
});
