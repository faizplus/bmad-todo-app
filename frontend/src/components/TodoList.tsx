import { useTodos } from '../context/TodoContext';
import { EmptyState } from './EmptyState';
import { ErrorState } from './ErrorState';
import { TodoItem } from './TodoItem';
import styles from './TodoList.module.css';
import { TodoListSkeleton } from './TodoListSkeleton';

function TodoList(): React.JSX.Element {
  const { todos, loading, error, toggleTodo, deleteTodo, retry } = useTodos();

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
              onToggle={toggleTodo}
              onDelete={deleteTodo}
            />
          ))}
        </div>
      )}
    </main>
  );
}

export { TodoList };
