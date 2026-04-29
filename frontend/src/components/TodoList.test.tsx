import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import type { TodoContextValue } from '../context/TodoContext';
import { TodoList } from './TodoList';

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

describe('TodoList', () => {
  it('renders loading skeleton when loading is true', () => {
    mockUseTodos.mockReturnValue({ ...baseMock, loading: true });
    render(<TodoList />);
    expect(screen.getByLabelText('Loading todos')).toBeInTheDocument();
  });

  it('renders error state when error is set and todos is empty', () => {
    mockUseTodos.mockReturnValue({ ...baseMock, error: 'Network error' });
    render(<TodoList />);
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText('Network error')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });

  it('renders empty state when no todos and not loading', () => {
    mockUseTodos.mockReturnValue({ ...baseMock });
    render(<TodoList />);
    expect(screen.getByText('What do you need to do?')).toBeInTheDocument();
  });

  it('renders todo items when todos exist', () => {
    mockUseTodos.mockReturnValue({
      ...baseMock,
      todos: [
        { id: '1', text: 'First todo', completed: false, createdAt: '2026-04-29T10:00:00.000Z' },
        { id: '2', text: 'Second todo', completed: true, createdAt: '2026-04-29T11:00:00.000Z' },
      ],
    });
    render(<TodoList />);
    expect(screen.getByText('First todo')).toBeInTheDocument();
    expect(screen.getByText('Second todo')).toBeInTheDocument();
  });

  it('calls retry when retry button is clicked in error state', async () => {
    const user = userEvent.setup();
    const retry = vi.fn();
    mockUseTodos.mockReturnValue({ ...baseMock, error: 'Failed', retry });
    render(<TodoList />);
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(retry).toHaveBeenCalledOnce();
  });

  it('renders correct number of todo items', () => {
    mockUseTodos.mockReturnValue({
      ...baseMock,
      todos: [
        { id: '1', text: 'Todo A', completed: false, createdAt: '2026-04-29T10:00:00.000Z' },
        { id: '2', text: 'Todo B', completed: false, createdAt: '2026-04-29T11:00:00.000Z' },
        { id: '3', text: 'Todo C', completed: true, createdAt: '2026-04-29T12:00:00.000Z' },
      ],
    });
    render(<TodoList />);
    const deleteButtons = screen.getAllByRole('button', { name: /^Delete / });
    expect(deleteButtons).toHaveLength(3);
  });

  it('has main element with aria-label="Todo list"', () => {
    mockUseTodos.mockReturnValue({ ...baseMock });
    render(<TodoList />);
    expect(screen.getByRole('main', { name: 'Todo list' })).toBeInTheDocument();
  });

  it('sets aria-busy on main when loading', () => {
    mockUseTodos.mockReturnValue({ ...baseMock, loading: true });
    render(<TodoList />);
    expect(screen.getByRole('main', { name: 'Todo list' })).toHaveAttribute('aria-busy', 'true');
  });

  it('does not show todo list while loading even if stale todos exist', () => {
    mockUseTodos.mockReturnValue({
      ...baseMock,
      loading: true,
      todos: [
        { id: '1', text: 'Stale todo', completed: false, createdAt: '2026-04-29T10:00:00.000Z' },
      ],
    });
    render(<TodoList />);
    expect(screen.getByLabelText('Loading todos')).toBeInTheDocument();
    expect(screen.queryByText('Stale todo')).not.toBeInTheDocument();
  });

  it('calls toggleTodo with id and new completed state when checkbox clicked', async () => {
    const user = userEvent.setup();
    const toggleTodo = vi.fn().mockResolvedValue(undefined);
    mockUseTodos.mockReturnValue({
      ...baseMock,
      todos: [
        { id: '1', text: 'Test todo', completed: false, createdAt: '2026-04-29T10:00:00.000Z' },
      ],
      toggleTodo,
    });
    render(<TodoList />);
    await user.click(screen.getByRole('button', { name: 'Mark Test todo as complete' }));
    expect(toggleTodo).toHaveBeenCalledWith('1', true);
  });

  it('calls deleteTodo with id when delete button clicked', async () => {
    const user = userEvent.setup();
    const deleteTodo = vi.fn().mockResolvedValue(undefined);
    mockUseTodos.mockReturnValue({
      ...baseMock,
      todos: [
        { id: '1', text: 'Test todo', completed: false, createdAt: '2026-04-29T10:00:00.000Z' },
      ],
      deleteTodo,
    });
    render(<TodoList />);
    await user.click(screen.getByRole('button', { name: 'Delete Test todo' }));
    expect(deleteTodo).toHaveBeenCalledWith('1');
  });

  it('shows inline error when toggle fails', async () => {
    const user = userEvent.setup();
    const toggleTodo = vi.fn().mockRejectedValue(new Error('Network error'));
    mockUseTodos.mockReturnValue({
      ...baseMock,
      todos: [
        { id: '1', text: 'Test todo', completed: false, createdAt: '2026-04-29T10:00:00.000Z' },
      ],
      toggleTodo,
    });
    render(<TodoList />);
    await user.click(screen.getByRole('button', { name: 'Mark Test todo as complete' }));

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent("Couldn't save. Try again.");
    });
  });

  it('shows inline error when delete fails', async () => {
    const user = userEvent.setup();
    const deleteTodo = vi.fn().mockRejectedValue(new Error('Server error'));
    mockUseTodos.mockReturnValue({
      ...baseMock,
      todos: [
        { id: '1', text: 'Test todo', completed: false, createdAt: '2026-04-29T10:00:00.000Z' },
      ],
      deleteTodo,
    });
    render(<TodoList />);
    await user.click(screen.getByRole('button', { name: 'Delete Test todo' }));

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent("Couldn't delete. Try again.");
    });
  });

  it('clears inline error on next successful action', async () => {
    const user = userEvent.setup();
    const toggleTodo = vi.fn()
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValueOnce(undefined);
    mockUseTodos.mockReturnValue({
      ...baseMock,
      todos: [
        { id: '1', text: 'Test todo', completed: false, createdAt: '2026-04-29T10:00:00.000Z' },
      ],
      toggleTodo,
    });
    render(<TodoList />);

    // First click - fails
    await user.click(screen.getByRole('button', { name: 'Mark Test todo as complete' }));
    await waitFor(() => {
      expect(screen.getByRole('status')).toBeInTheDocument();
    });

    // Second click - succeeds
    await user.click(screen.getByRole('button', { name: 'Mark Test todo as complete' }));
    await waitFor(() => {
      expect(screen.queryByRole('status')).not.toBeInTheDocument();
    });
  });

  it('shows no inline error when toggle succeeds', async () => {
    const user = userEvent.setup();
    const toggleTodo = vi.fn().mockResolvedValue(undefined);
    mockUseTodos.mockReturnValue({
      ...baseMock,
      todos: [
        { id: '1', text: 'Test todo', completed: false, createdAt: '2026-04-29T10:00:00.000Z' },
      ],
      toggleTodo,
    });
    render(<TodoList />);
    await user.click(screen.getByRole('button', { name: 'Mark Test todo as complete' }));

    await waitFor(() => {
      expect(toggleTodo).toHaveBeenCalled();
    });
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});
