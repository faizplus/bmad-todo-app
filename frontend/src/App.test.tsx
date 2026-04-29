import { Theme } from '@radix-ui/themes';
import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { App } from './App';

vi.mock('./services/todos.service', () => ({
  fetchTodos: vi.fn().mockResolvedValue([]),
  createTodo: vi.fn(),
  toggleTodo: vi.fn(),
  deleteTodo: vi.fn(),
}));

describe('App', () => {
  it('renders the app title', async () => {
    render(
      <Theme>
        <App />
      </Theme>,
    );
    expect(screen.getByRole('heading', { name: 'Todo App' })).toBeInTheDocument();
    await waitFor(() => {
      // Wait for TodoProvider to finish loading
    });
  });

  it('renders the todo input form', async () => {
    render(
      <Theme>
        <App />
      </Theme>,
    );
    expect(screen.getByRole('form', { name: 'Add a new todo' })).toBeInTheDocument();
    await waitFor(() => {
      // Wait for TodoProvider to finish loading
    });
  });
});
