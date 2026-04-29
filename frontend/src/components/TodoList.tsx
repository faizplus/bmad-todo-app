import { useCallback, useRef, useState } from 'react';

import { useTodos } from '../context/TodoContext';
import { EmptyState } from './EmptyState';
import { ErrorState } from './ErrorState';
import { TodoItem } from './TodoItem';
import styles from './TodoList.module.css';
import { TodoListSkeleton } from './TodoListSkeleton';

const AUTO_DISMISS_MS = 5000;

function TodoList(): React.JSX.Element {
  const { todos, loading, error, toggleTodo, deleteTodo, retry } = useTodos();
  const [itemErrors, setItemErrors] = useState<Record<string, string | null>>({});
  const dismissTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  const scheduleDismiss = useCallback((id: string) => {
    if (dismissTimers.current[id]) {
      clearTimeout(dismissTimers.current[id]);
    }
    dismissTimers.current[id] = setTimeout(() => {
      setItemErrors(prev => ({ ...prev, [id]: null }));
      delete dismissTimers.current[id];
    }, AUTO_DISMISS_MS);
  }, []);

  const handleToggle = async (id: string, completed: boolean): Promise<void> => {
    setItemErrors(prev => ({ ...prev, [id]: null }));

    try {
      await toggleTodo(id, completed);
    } catch {
      setItemErrors(prev => ({ ...prev, [id]: "Couldn't save. Try again." }));
      scheduleDismiss(id);
    }
  };

  const handleDelete = async (id: string): Promise<void> => {
    setItemErrors(prev => ({ ...prev, [id]: null }));

    try {
      await deleteTodo(id);
    } catch {
      setItemErrors(prev => ({ ...prev, [id]: "Couldn't delete. Try again." }));
      scheduleDismiss(id);
    }
  };

  return (
    <main aria-label="Todo list" aria-busy={loading}>
      {loading && <TodoListSkeleton />}
      {!loading && error !== null && todos.length === 0 && (
        <ErrorState message={error} onRetry={retry} />
      )}
      {!loading && error === null && todos.length === 0 && <EmptyState />}
      {!loading && todos.length > 0 && (
        <div className={styles.list}>
          {todos.map(todo => (
            <TodoItem
              key={todo.id}
              todo={todo}
              onToggle={handleToggle}
              onDelete={handleDelete}
              error={itemErrors[todo.id]}
            />
          ))}
        </div>
      )}
    </main>
  );
}

export { TodoList };
