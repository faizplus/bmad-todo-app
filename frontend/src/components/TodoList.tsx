import { useCallback, useEffect, useRef, useState } from 'react';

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
  const pendingFocusIndex = useRef<number | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const inputSelector = 'input[type="text"]';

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

  const handleDelete = async (id: string, index: number): Promise<void> => {
    setItemErrors(prev => ({ ...prev, [id]: null }));

    const isLast = index === todos.length - 1;
    pendingFocusIndex.current = isLast ? -1 : index;

    try {
      await deleteTodo(id);
    } catch {
      pendingFocusIndex.current = null;
      setItemErrors(prev => ({ ...prev, [id]: "Couldn't delete. Try again." }));
      scheduleDismiss(id);
    }
  };

  useEffect(() => {
    if (pendingFocusIndex.current === null) return;

    const focusIndex = pendingFocusIndex.current;
    pendingFocusIndex.current = null;

    if (focusIndex === -1) {
      const input = document.querySelector<HTMLInputElement>(inputSelector);
      input?.focus();
    } else {
      const buttons = listRef.current?.querySelectorAll<HTMLButtonElement>(
        '[aria-label^="Toggle: "]'
      );
      const target = buttons?.[focusIndex];
      target?.focus();
    }
  }, [todos]);

  return (
    <main aria-label="Todo list" aria-busy={loading}>
      {loading && <TodoListSkeleton />}
      {!loading && error !== null && todos.length === 0 && (
        <ErrorState message={error} onRetry={retry} />
      )}
      {!loading && error === null && todos.length === 0 && <EmptyState />}
      {!loading && todos.length > 0 && (
        <ul className={styles.list} ref={listRef}>
          {todos.map((todo, index) => (
            <TodoItem
              key={todo.id}
              todo={todo}
              onToggle={handleToggle}
              onDelete={(id) => handleDelete(id, index)}
              error={itemErrors[todo.id]}
            />
          ))}
        </ul>
      )}
    </main>
  );
}

export { TodoList };
