import type { Todo } from '@shared/schemas/todo';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { TodoProvider, useTodos } from './TodoContext';

vi.mock('../services/todos.service', () => ({
  fetchTodos: vi.fn(),
  createTodo: vi.fn(),
  toggleTodo: vi.fn(),
  deleteTodo: vi.fn(),
}));

import * as todosService from '../services/todos.service';

const mockFetchTodos = vi.mocked(todosService.fetchTodos);
const mockCreateTodo = vi.mocked(todosService.createTodo);
const mockToggleTodo = vi.mocked(todosService.toggleTodo);
const mockDeleteTodo = vi.mocked(todosService.deleteTodo);

const wrapper = ({ children }: { children: ReactNode }) => (
  <TodoProvider>{children}</TodoProvider>
);

const makeTodo = (overrides: Partial<Todo> = {}): Todo => ({
  id: crypto.randomUUID(),
  text: 'Test todo',
  completed: false,
  createdAt: '2026-01-01T00:00:00.000Z',
  ...overrides,
});

describe('TodoContext', () => {
  beforeEach(() => {
    mockFetchTodos.mockResolvedValue([]);
  });

  describe('useTodos without provider', () => {
    it('throws when used outside TodoProvider', () => {
      expect(() => {
        renderHook(() => useTodos());
      }).toThrow('useTodos must be used within a TodoProvider');
    });
  });

  describe('initial load', () => {
    it('sets loading true initially, then false after fetch', async () => {
      const todos = [makeTodo()];
      mockFetchTodos.mockResolvedValue(todos);

      const { result } = renderHook(() => useTodos(), { wrapper });

      expect(result.current.loading).toBe(true);

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      expect(result.current.todos).toEqual(todos);
      expect(result.current.error).toBeNull();
    });

    it('sets error on fetch failure', async () => {
      mockFetchTodos.mockRejectedValue(new Error('Network error'));

      const { result } = renderHook(() => useTodos(), { wrapper });

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      expect(result.current.error).toBe('Network error');
      expect(result.current.todos).toEqual([]);
    });
  });

  describe('addTodo', () => {
    it('optimistically adds todo and replaces with server response', async () => {
      mockFetchTodos.mockResolvedValue([]);
      const serverTodo = makeTodo({ text: 'New todo' });
      mockCreateTodo.mockResolvedValue(serverTodo);

      const { result } = renderHook(() => useTodos(), { wrapper });

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      await act(async () => {
        await result.current.addTodo('New todo');
      });

      expect(result.current.todos).toHaveLength(1);
      expect(result.current.todos[0]).toEqual(serverTodo);
      expect(mockCreateTodo).toHaveBeenCalledWith('New todo');
    });

    it('reverts optimistic add on failure and sets error', async () => {
      mockFetchTodos.mockResolvedValue([]);
      mockCreateTodo.mockRejectedValue(new Error('Create failed'));

      const { result } = renderHook(() => useTodos(), { wrapper });

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      await act(async () => {
        await expect(result.current.addTodo('New todo')).rejects.toThrow('Create failed');
      });

      expect(result.current.todos).toEqual([]);
      expect(result.current.error).toBe('Create failed');
    });
  });

  describe('toggleTodo', () => {
    it('optimistically toggles todo and updates with server response', async () => {
      const todo = makeTodo({ id: 'abc', completed: false });
      const toggled = { ...todo, completed: true };
      mockFetchTodos.mockResolvedValue([todo]);
      mockToggleTodo.mockResolvedValue(toggled);

      const { result } = renderHook(() => useTodos(), { wrapper });

      await waitFor(() => {
        expect(result.current.todos).toHaveLength(1);
      });

      await act(async () => {
        await result.current.toggleTodo('abc', true);
      });

      expect(result.current.todos[0].completed).toBe(true);
      expect(mockToggleTodo).toHaveBeenCalledWith('abc', true);
    });

    it('reverts optimistic toggle on failure and sets error', async () => {
      const todo = makeTodo({ id: 'abc', completed: false });
      mockFetchTodos.mockResolvedValue([todo]);
      mockToggleTodo.mockRejectedValue(new Error('Toggle failed'));

      const { result } = renderHook(() => useTodos(), { wrapper });

      await waitFor(() => {
        expect(result.current.todos).toHaveLength(1);
      });

      await act(async () => {
        await expect(result.current.toggleTodo('abc', true)).rejects.toThrow('Toggle failed');
      });

      expect(result.current.todos[0].completed).toBe(false);
      expect(result.current.error).toBe('Toggle failed');
    });
  });

  describe('deleteTodo', () => {
    it('optimistically removes todo', async () => {
      const todo = makeTodo({ id: 'abc' });
      mockFetchTodos.mockResolvedValue([todo]);
      mockDeleteTodo.mockResolvedValue(undefined);

      const { result } = renderHook(() => useTodos(), { wrapper });

      await waitFor(() => {
        expect(result.current.todos).toHaveLength(1);
      });

      await act(async () => {
        await result.current.deleteTodo('abc');
      });

      expect(result.current.todos).toHaveLength(0);
      expect(mockDeleteTodo).toHaveBeenCalledWith('abc');
    });

    it('reverts optimistic delete on failure and sets error', async () => {
      const todo = makeTodo({ id: 'abc' });
      mockFetchTodos.mockResolvedValue([todo]);
      mockDeleteTodo.mockRejectedValue(new Error('Delete failed'));

      const { result } = renderHook(() => useTodos(), { wrapper });

      await waitFor(() => {
        expect(result.current.todos).toHaveLength(1);
      });

      await act(async () => {
        await expect(result.current.deleteTodo('abc')).rejects.toThrow('Delete failed');
      });

      expect(result.current.todos).toHaveLength(1);
      expect(result.current.todos[0].id).toBe('abc');
      expect(result.current.error).toBe('Delete failed');
    });
  });

  describe('retry', () => {
    it('clears error and re-fetches todos', async () => {
      mockFetchTodos.mockRejectedValueOnce(new Error('Network error'));

      const { result } = renderHook(() => useTodos(), { wrapper });

      await waitFor(() => {
        expect(result.current.error).toBe('Network error');
      });

      const todos = [makeTodo()];
      mockFetchTodos.mockResolvedValue(todos);

      act(() => {
        result.current.retry();
      });

      await waitFor(() => {
        expect(result.current.error).toBeNull();
        expect(result.current.todos).toEqual(todos);
      });
    });
  });
});
