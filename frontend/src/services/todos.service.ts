import type { Todo } from '@shared/schemas/todo';
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
});

const extractError = (error: unknown): never => {
  if (axios.isAxiosError(error)) {
    const raw = error.response?.data?.error;
    const message = typeof raw === 'string' ? raw : 'Something went wrong';
    throw new Error(message);
  }
  throw new Error('Something went wrong');
};

export const fetchTodos = async (): Promise<Todo[]> => {
  try {
    const response = await api.get<{ data: Todo[] }>('/api/todos');
    return response.data.data;
  } catch (error) {
    return extractError(error);
  }
};

export const createTodo = async (text: string): Promise<Todo> => {
  try {
    const response = await api.post<{ data: Todo }>('/api/todos', { text });
    return response.data.data;
  } catch (error) {
    return extractError(error);
  }
};

export const toggleTodo = async (id: string, completed: boolean): Promise<Todo> => {
  try {
    const response = await api.patch<{ data: Todo }>(`/api/todos/${id}`, { completed });
    return response.data.data;
  } catch (error) {
    return extractError(error);
  }
};

export const deleteTodo = async (id: string): Promise<void> => {
  try {
    await api.delete(`/api/todos/${id}`);
  } catch (error) {
    return extractError(error);
  }
};
