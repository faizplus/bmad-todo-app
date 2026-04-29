import type { Todo } from '@shared/schemas/todo';
import type { ReactNode } from 'react';
import { createContext, useContext, useEffect, useState } from 'react';

import * as todosService from '../services/todos.service';

interface TodoContextValue {
  todos: Todo[];
  loading: boolean;
  error: string | null;
  addTodo: (text: string) => Promise<void>;
  toggleTodo: (id: string, completed: boolean) => Promise<void>;
  deleteTodo: (id: string) => Promise<void>;
  retry: () => void;
}

const TodoContext = createContext<TodoContextValue | null>(null);

interface TodoProviderProps {
  children: ReactNode;
}

function TodoProvider({ children }: TodoProviderProps): React.JSX.Element {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadTodos = async (): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      const data = await todosService.fetchTodos();
      setTodos(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- standard async data fetching pattern
    void loadTodos();
  }, []);

  /** Adds a todo optimistically. Rejects on API failure — callers must handle the rejection. */
  const addTodo = async (text: string): Promise<void> => {
    const tempId = crypto.randomUUID();
    const tempTodo: Todo = {
      id: tempId,
      text,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    const snapshot = [...todos];

    setError(null);
    setTodos(prev => [...prev, tempTodo]);

    try {
      const created = await todosService.createTodo(text);
      setTodos(prev => prev.map(t => (t.id === tempId ? created : t)));
    } catch (err) {
      setTodos(snapshot);
      setError(err instanceof Error ? err.message : 'Something went wrong');
      throw err;
    }
  };

  /** Toggles a todo optimistically. Rejects on API failure — callers must handle the rejection. */
  const toggleTodo = async (id: string, completed: boolean): Promise<void> => {
    const snapshot = [...todos];

    setError(null);
    setTodos(prev => prev.map(t => (t.id === id ? { ...t, completed } : t)));

    try {
      const updated = await todosService.toggleTodo(id, completed);
      setTodos(prev => prev.map(t => (t.id === id ? updated : t)));
    } catch (err) {
      setTodos(snapshot);
      setError(err instanceof Error ? err.message : 'Something went wrong');
      throw err;
    }
  };

  /** Deletes a todo optimistically. Rejects on API failure — callers must handle the rejection. */
  const deleteTodo = async (id: string): Promise<void> => {
    const snapshot = [...todos];

    setError(null);
    setTodos(prev => prev.filter(t => t.id !== id));

    try {
      await todosService.deleteTodo(id);
    } catch (err) {
      setTodos(snapshot);
      setError(err instanceof Error ? err.message : 'Something went wrong');
      throw err;
    }
  };

  const retry = (): void => {
    void loadTodos();
  };

  return (
    <TodoContext.Provider value={{ todos, loading, error, addTodo, toggleTodo, deleteTodo, retry }}>
      {children}
    </TodoContext.Provider>
  );
}

function useTodos(): TodoContextValue {
  const context = useContext(TodoContext);
  if (context === null) {
    throw new Error('useTodos must be used within a TodoProvider');
  }
  return context;
}

// eslint-disable-next-line react-refresh/only-export-components -- Context pattern requires hook+provider co-export
export { TodoProvider, useTodos };
export type { TodoContextValue };
