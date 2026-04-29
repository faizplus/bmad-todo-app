import axios, { AxiosError, AxiosHeaders } from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createTodo, deleteTodo, fetchTodos, toggleTodo } from './todos.service';

vi.mock('axios', async () => {
  const mockAxiosInstance = {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  };

  const actual = await vi.importActual<typeof import('axios')>('axios');

  return {
    ...actual,
    default: {
      ...actual.default,
      create: vi.fn(() => mockAxiosInstance),
      isAxiosError: actual.default.isAxiosError,
    },
  };
});

function getApiInstance() {
  const mocked = vi.mocked(axios.create);
  return mocked.mock.results[0]?.value as {
    get: ReturnType<typeof vi.fn>;
    post: ReturnType<typeof vi.fn>;
    patch: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
  };
}

function createAxiosError(message: string, responseData?: unknown, status?: number): AxiosError {
  const error = new AxiosError(message);
  if (responseData !== undefined) {
    error.response = {
      data: responseData,
      status: status || 400,
      statusText: 'Bad Request',
      headers: {},
      config: { headers: new AxiosHeaders() },
    };
  }
  return error;
}

describe('todos.service', () => {
  let api: ReturnType<typeof getApiInstance>;

  beforeEach(() => {
    vi.resetModules();
  });

  beforeEach(async () => {
    const module = await import('./todos.service');
    // Re-assign to trigger module re-evaluation
    void module;
    api = getApiInstance();
  });

  describe('fetchTodos', () => {
    it('calls GET /api/todos and unwraps envelope', async () => {
      const todos = [
        { id: '1', text: 'Test', completed: false, createdAt: '2026-01-01T00:00:00.000Z' },
      ];
      api.get.mockResolvedValue({ data: { data: todos } });

      const result = await fetchTodos();

      expect(api.get).toHaveBeenCalledWith('/api/todos');
      expect(result).toEqual(todos);
    });

    it('throws user-friendly error on API failure', async () => {
      api.get.mockRejectedValue(createAxiosError('Request failed', { error: 'Server error' }));

      await expect(fetchTodos()).rejects.toThrow('Server error');
    });

    it('throws generic message when no error field in response', async () => {
      api.get.mockRejectedValue(createAxiosError('Request failed', {}));

      await expect(fetchTodos()).rejects.toThrow('Something went wrong');
    });

    it('throws generic message for non-Axios errors', async () => {
      api.get.mockRejectedValue(new TypeError('Network error'));

      await expect(fetchTodos()).rejects.toThrow('Something went wrong');
    });
  });

  describe('createTodo', () => {
    it('calls POST /api/todos with text and unwraps envelope', async () => {
      const todo = { id: '2', text: 'New', completed: false, createdAt: '2026-01-01T00:00:00.000Z' };
      api.post.mockResolvedValue({ data: { data: todo } });

      const result = await createTodo('New');

      expect(api.post).toHaveBeenCalledWith('/api/todos', { text: 'New' });
      expect(result).toEqual(todo);
    });

    it('throws extracted error on failure', async () => {
      api.post.mockRejectedValue(createAxiosError('Request failed', { error: 'Text is required' }, 400));

      await expect(createTodo('')).rejects.toThrow('Text is required');
    });
  });

  describe('toggleTodo', () => {
    it('calls PATCH /api/todos/:id with completed and unwraps envelope', async () => {
      const todo = { id: '3', text: 'Toggle', completed: true, createdAt: '2026-01-01T00:00:00.000Z' };
      api.patch.mockResolvedValue({ data: { data: todo } });

      const result = await toggleTodo('3', true);

      expect(api.patch).toHaveBeenCalledWith('/api/todos/3', { completed: true });
      expect(result).toEqual(todo);
    });

    it('throws extracted error on failure', async () => {
      api.patch.mockRejectedValue(createAxiosError('Request failed', { error: 'Todo not found' }, 404));

      await expect(toggleTodo('invalid', true)).rejects.toThrow('Todo not found');
    });
  });

  describe('deleteTodo', () => {
    it('calls DELETE /api/todos/:id', async () => {
      api.delete.mockResolvedValue({ status: 204 });

      await deleteTodo('4');

      expect(api.delete).toHaveBeenCalledWith('/api/todos/4');
    });

    it('throws extracted error on failure', async () => {
      api.delete.mockRejectedValue(createAxiosError('Request failed', { error: 'Todo not found' }, 404));

      await expect(deleteTodo('invalid')).rejects.toThrow('Todo not found');
    });
  });
});
