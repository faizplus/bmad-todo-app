import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Route } from '@playwright/test';
import { resetDatabase, seedTodo, verifyStackHealth } from './helpers';

test.describe('Accessibility audit', () => {
  test.beforeEach(async () => {
    await verifyStackHealth();
    await resetDatabase();
  });

  test('empty state has no accessibility violations', async ({ page }) => {
    await page.goto('/');

    // Wait for empty state to render (no todos)
    await expect(page.getByText(/what do you need to do/i)).toBeVisible();

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();

    if (results.violations.length > 0) {
      console.log(
        'Violations:',
        results.violations.map((v) => ({
          id: v.id,
          impact: v.impact,
          description: v.description,
          nodes: v.nodes.length,
        }))
      );
    }

    expect(results.violations).toHaveLength(0);
  });

  test('populated list has no accessibility violations', async ({ page }) => {
    await seedTodo('Buy groceries');
    await seedTodo('Walk the dog');
    await seedTodo('Read a book');

    await page.goto('/');

    // Wait for todos to render
    await expect(page.getByText('Buy groceries')).toBeVisible();
    await expect(page.getByText('Walk the dog')).toBeVisible();
    await expect(page.getByText('Read a book')).toBeVisible();

    // Toggle one todo to completed state
    await page.getByRole('button', { name: /toggle: buy groceries/i }).click();
    await expect(page.getByText('Buy groceries')).toHaveCSS(
      'text-decoration-line',
      'line-through'
    );

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();

    if (results.violations.length > 0) {
      console.log(
        'Violations:',
        results.violations.map((v) => ({
          id: v.id,
          impact: v.impact,
          description: v.description,
          nodes: v.nodes.length,
        }))
      );
    }

    expect(results.violations).toHaveLength(0);
  });

  test('error state has no accessibility violations', async ({ page }) => {
    // Intercept API to simulate failure
    await page.route('**/api/todos', (route) => route.abort('connectionrefused'));

    await page.goto('/');

    // Wait for error state to render
    await expect(page.getByRole('alert')).toBeVisible();

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();

    if (results.violations.length > 0) {
      console.log(
        'Violations:',
        results.violations.map((v) => ({
          id: v.id,
          impact: v.impact,
          description: v.description,
          nodes: v.nodes.length,
        }))
      );
    }

    expect(results.violations).toHaveLength(0);
  });

  test('loading state has no accessibility violations', async ({ page }) => {
    let pendingRoute: Route | undefined;

    // Intercept API to hold loading state indefinitely
    await page.route('**/api/todos', (route) => {
      pendingRoute = route;
    });

    await page.goto('/');

    // Wait for loading state (skeleton) to be visible
    await expect(page.getByRole('status', { name: 'Loading todos' })).toBeVisible();

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();

    if (results.violations.length > 0) {
      console.log(
        'Violations:',
        results.violations.map((v) => ({
          id: v.id,
          impact: v.impact,
          description: v.description,
          nodes: v.nodes.length,
        }))
      );
    }

    expect(results.violations).toHaveLength(0);

    // Cleanup: abort the pending request and deregister handler
    if (pendingRoute) await pendingRoute.abort();
    await page.unroute('**/api/todos');
  });
});
