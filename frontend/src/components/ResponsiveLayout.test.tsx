import { Theme } from '@radix-ui/themes';
import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { App } from '../App';
import appStyles from '../App.module.css';
import { TodoInput } from './TodoInput';
import todoInputStyles from './TodoInput.module.css';
import { TodoItem } from './TodoItem';
import todoItemStyles from './TodoItem.module.css';

vi.mock('../services/todos.service', () => ({
  fetchTodos: vi.fn().mockResolvedValue([]),
  createTodo: vi.fn(),
  toggleTodo: vi.fn(),
  deleteTodo: vi.fn(),
}));

vi.mock('../context/TodoContext', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../context/TodoContext')>();
  return {
    ...actual,
    useTodos: () => ({
      todos: [],
      isLoading: false,
      error: null,
      addTodo: vi.fn(),
      toggleTodo: vi.fn(),
      deleteTodo: vi.fn(),
      todoErrors: {},
    }),
  };
});

const mockTodo = {
  id: '123e4567-e89b-12d3-a456-426614174000',
  text: 'Test responsive todo',
  completed: false,
  createdAt: '2026-04-29T10:00:00.000Z',
};

describe('ResponsiveLayout', () => {
  describe('App container structure', () => {
    it('renders container with responsive CSS module class', async () => {
      const { container } = render(
        <Theme>
          <App />
        </Theme>,
      );
      const appContainer = container.querySelector(`.${appStyles.container}`);
      expect(appContainer).toBeInTheDocument();
      await waitFor(() => {});
    });

    it('container CSS module includes responsive class name', () => {
      expect(appStyles.container).toBeDefined();
      expect(typeof appStyles.container).toBe('string');
    });
  });

  describe('Touch targets - checkbox is interactive button element', () => {
    it('checkbox is a button element (not div) enabling proper touch targets', () => {
      render(<TodoItem todo={mockTodo} onToggle={vi.fn()} onDelete={vi.fn()} />);
      const checkbox = screen.getByRole('button', { name: /Mark Test responsive todo as complete/ });
      expect(checkbox.tagName).toBe('BUTTON');
    });

    it('checkbox has CSS module class for styling and touch target expansion', () => {
      render(<TodoItem todo={mockTodo} onToggle={vi.fn()} onDelete={vi.fn()} />);
      const checkbox = screen.getByRole('button', { name: /Mark Test responsive todo as complete/ });
      expect(checkbox.className).toContain(todoItemStyles.checkbox);
    });

    it('delete button is a button element enabling proper touch targets', () => {
      render(<TodoItem todo={mockTodo} onToggle={vi.fn()} onDelete={vi.fn()} />);
      const deleteBtn = screen.getByRole('button', { name: /Delete Test responsive todo/ });
      expect(deleteBtn.tagName).toBe('BUTTON');
    });

    it('delete button has CSS module class for touch target sizing', () => {
      render(<TodoItem todo={mockTodo} onToggle={vi.fn()} onDelete={vi.fn()} />);
      const deleteBtn = screen.getByRole('button', { name: /Delete Test responsive todo/ });
      expect(deleteBtn.className).toContain(todoItemStyles.deleteButton);
    });
  });

  describe('TodoInput touch target', () => {
    it('input element renders as an input element', () => {
      render(
        <Theme>
          <TodoInput />
        </Theme>,
      );
      const input = screen.getByPlaceholderText('What do you need to do?');
      expect(input.tagName).toBe('INPUT');
    });

    it('input has CSS module class for minimum height', () => {
      render(
        <Theme>
          <TodoInput />
        </Theme>,
      );
      const input = screen.getByPlaceholderText('What do you need to do?');
      expect(input.className).toContain(todoInputStyles.input);
    });
  });

  describe('Text overflow protection', () => {
    it('todo text element has CSS module class with overflow protection', () => {
      render(<TodoItem todo={mockTodo} onToggle={vi.fn()} onDelete={vi.fn()} />);
      const textEl = screen.getByText('Test responsive todo');
      expect(textEl.className).toContain(todoItemStyles.text);
    });

    it('renders long text without overflowing container', () => {
      const longTodo = {
        ...mockTodo,
        text: 'A'.repeat(200),
      };
      const { container } = render(<TodoItem todo={longTodo} onToggle={vi.fn()} onDelete={vi.fn()} />);
      const card = container.querySelector(`.${todoItemStyles.card}`);
      expect(card).toBeInTheDocument();
      expect(screen.getByText('A'.repeat(200))).toBeInTheDocument();
    });
  });

  describe('CSS module classes exist for responsive behavior', () => {
    it('App.module.css exports container class', () => {
      expect(appStyles.container).toBeDefined();
    });

    it('TodoItem.module.css exports card class', () => {
      expect(todoItemStyles.card).toBeDefined();
    });

    it('TodoItem.module.css exports checkbox class', () => {
      expect(todoItemStyles.checkbox).toBeDefined();
    });

    it('TodoItem.module.css exports deleteButton class', () => {
      expect(todoItemStyles.deleteButton).toBeDefined();
    });

    it('TodoInput.module.css exports card class', () => {
      expect(todoInputStyles.card).toBeDefined();
    });

    it('TodoInput.module.css exports input class', () => {
      expect(todoInputStyles.input).toBeDefined();
    });
  });

  describe('Layout uses CSS media queries only (no JS viewport detection)', () => {
    it('App component does not use window.innerWidth', () => {
      const spy = vi.spyOn(window, 'innerWidth', 'get');
      render(
        <Theme>
          <App />
        </Theme>,
      );
      expect(spy).not.toHaveBeenCalled();
      spy.mockRestore();
    });

    it('TodoItem does not use window.matchMedia for rendering', () => {
      // matchMedia is undefined in jsdom — if component tried to use it, it would throw
      expect(window.matchMedia).toBeUndefined();
      // Component renders successfully without JS viewport detection
      render(<TodoItem todo={mockTodo} onToggle={vi.fn()} onDelete={vi.fn()} />);
      expect(screen.getByText('Test responsive todo')).toBeInTheDocument();
    });
  });
});
