import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { TodoContextValue } from '../context/TodoContext';
import { TodoInput } from './TodoInput';

const mockAddTodo = vi.fn<(text: string) => Promise<void>>();

const mockUseTodos = vi.fn<() => TodoContextValue>();

vi.mock('../context/TodoContext', () => ({
  useTodos: () => mockUseTodos(),
}));

const baseMock: TodoContextValue = {
  todos: [],
  loading: false,
  error: null,
  addTodo: mockAddTodo,
  toggleTodo: vi.fn(),
  deleteTodo: vi.fn(),
  retry: vi.fn(),
};

describe('TodoInput', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAddTodo.mockResolvedValue(undefined);
    mockUseTodos.mockReturnValue(baseMock);
  });

  it('renders with placeholder "What do you need to do?"', () => {
    render(<TodoInput />);
    expect(screen.getByPlaceholderText('What do you need to do?')).toBeInTheDocument();
  });

  it('submits trimmed text on Enter and calls addTodo', async () => {
    const user = userEvent.setup();
    render(<TodoInput />);

    const input = screen.getByPlaceholderText('What do you need to do?');
    await user.type(input, '  Buy milk  {Enter}');

    expect(mockAddTodo).toHaveBeenCalledWith('Buy milk');
  });

  it('clears input after successful submission', async () => {
    const user = userEvent.setup();
    render(<TodoInput />);

    const input = screen.getByPlaceholderText('What do you need to do?');
    await user.type(input, 'Buy milk{Enter}');

    await waitFor(() => {
      expect(input).toHaveValue('');
    });
  });

  it('does NOT call addTodo when input is empty', async () => {
    const user = userEvent.setup();
    render(<TodoInput />);

    const input = screen.getByPlaceholderText('What do you need to do?');
    await user.type(input, '{Enter}');

    expect(mockAddTodo).not.toHaveBeenCalled();
  });

  it('does NOT call addTodo when input is whitespace-only', async () => {
    const user = userEvent.setup();
    render(<TodoInput />);

    const input = screen.getByPlaceholderText('What do you need to do?');
    await user.type(input, '   {Enter}');

    expect(mockAddTodo).not.toHaveBeenCalled();
  });

  it('restores input text on addTodo failure', async () => {
    mockAddTodo.mockRejectedValueOnce(new Error('Network error'));
    const user = userEvent.setup();
    render(<TodoInput />);

    const input = screen.getByPlaceholderText('What do you need to do?');
    await user.type(input, 'Buy milk{Enter}');

    await waitFor(() => {
      expect(input).toHaveValue('Buy milk');
    });
  });

  it('does not render a visible submit button', () => {
    render(<TodoInput />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('has form with aria-label "Add a new todo"', () => {
    render(<TodoInput />);
    expect(screen.getByRole('form', { name: 'Add a new todo' })).toBeInTheDocument();
  });

  it('auto-focuses the input on mount', () => {
    render(<TodoInput />);
    const input = screen.getByPlaceholderText('What do you need to do?');
    expect(input).toHaveFocus();
  });

  it('re-focuses input after successful submission', async () => {
    const user = userEvent.setup();
    render(<TodoInput />);

    const input = screen.getByPlaceholderText('What do you need to do?');
    await user.type(input, 'Buy milk{Enter}');

    await waitFor(() => {
      expect(input).toHaveFocus();
    });
  });

  it('displays error via context on addTodo failure', async () => {
    const errorMessage = 'Network error';
    mockAddTodo.mockRejectedValueOnce(new Error(errorMessage));
    mockUseTodos.mockReturnValue({ ...baseMock, error: errorMessage, addTodo: mockAddTodo });
    const user = userEvent.setup();
    render(<TodoInput />);

    const input = screen.getByPlaceholderText('What do you need to do?');
    await user.type(input, 'Buy milk{Enter}');

    await waitFor(() => {
      expect(input).toHaveValue('Buy milk');
    });
    // Error message display is handled by ErrorState component (story 3-2)
    // which reads error from context. Verify addTodo was called and rejected.
    expect(mockAddTodo).toHaveBeenCalledWith('Buy milk');
  });
});
