import { useState } from 'react';

import { useTodos } from '../context/TodoContext';
import { EmptyState } from './EmptyState';
import { ErrorState } from './ErrorState';
import { TodoItem } from './TodoItem';
import styles from './TodoList.module.css';
import { TodoListSkeleton } from './TodoListSkeleton';

function TodoList(): React.JSX.Element {
  const { todos, loading, error, toggleTodo, deleteTodo, retry } = useTodos();
  const [itemErrors, setItemErrors] = useState<Record<string, string | null>>({});

  const handleToggle = async (id: string, completed: boolean): Promise<void> => {
    setItemErrors(prev => ({ ...prev, [id]: null }));

    try {
      await toggleTodo(id, completed);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Couldn't save. Try again.";
      setItemErrors(prev => ({ ...prev, [id]: message }));
    }
  };

  const handleDelete = async (id: string): Promise<void> => {
    setItemErrors(prev => ({ ...prev, [id]: null }));

    try {
      await deleteTodo(id);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Couldn't delete. Try again.";
      setItemErrors(prev => ({ ...prev, [id]: message }));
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
