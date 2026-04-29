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
  it('renders without crashing', async () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('bmad-todo-app');
    await waitFor(() => {
      // Wait for TodoProvider to finish loading
    });
  });
});
