import { render } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import { describe, expect, it, vi } from 'vitest';

import type { TodoContextValue } from '../context/TodoContext';
import { TodoInput } from './TodoInput';
import { TodoList } from './TodoList';

expect.extend(toHaveNoViolations);

const mockUseTodos = vi.fn<() => TodoContextValue>();

vi.mock('../context/TodoContext', () => ({
  useTodos: () => mockUseTodos(),
}));

const baseMock: TodoContextValue = {
  todos: [],
  loading: false,
  error: null,
  addTodo: vi.fn(),
  toggleTodo: vi.fn(),
  deleteTodo: vi.fn(),
  retry: vi.fn(),
};

function renderApp(overrides: Partial<TodoContextValue> = {}): HTMLElement {
  mockUseTodos.mockReturnValue({ ...baseMock, ...overrides });
  const { container } = render(
    <>
      <TodoInput />
      <TodoList />
    </>,
  );
  return container;
}

describe('Accessibility audit (axe-core)', () => {
  it('has no violations with populated todos', async () => {
    const container = renderApp({
      todos: [
        { id: '1', text: 'Buy groceries', completed: false, createdAt: '2026-04-29T10:00:00.000Z' },
        { id: '2', text: 'Walk the dog', completed: true, createdAt: '2026-04-29T11:00:00.000Z' },
      ],
    });
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('has no violations in loading state', async () => {
    const container = renderApp({ loading: true });
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('has no violations in error state', async () => {
    const container = renderApp({ error: 'Something went wrong' });
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('has no violations in empty state', async () => {
    const container = renderApp();
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
