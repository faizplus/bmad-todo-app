import type { Todo } from '@shared/schemas/todo';

import { InlineError } from './InlineError';
import styles from './TodoItem.module.css';

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: string, completed: boolean) => void;
  onDelete: (id: string) => void;
  error?: string | null;
}

function TodoItem({ todo, onToggle, onDelete, error }: TodoItemProps): React.JSX.Element {
  const handleToggle = (): void => {
    onToggle(todo.id, !todo.completed);
  };

  const handleDelete = (): void => {
    onDelete(todo.id);
  };

  return (
    <div>
      <div className={`${styles.card} ${todo.completed ? styles.completed : ''}`}>
        <button
          type="button"
          className={`${styles.checkbox} ${todo.completed ? styles.checkboxChecked : ''}`}
          onClick={handleToggle}
          aria-label={
            todo.completed
              ? `Mark ${todo.text} as incomplete`
              : `Mark ${todo.text} as complete`
          }
        >
          {todo.completed && <span className={styles.checkmark}>✓</span>}
        </button>
        <span className={`${styles.text} ${todo.completed ? styles.textCompleted : ''}`}>
          {todo.text}
        </span>
        <button
          type="button"
          className={styles.deleteButton}
          onClick={handleDelete}
          aria-label={`Delete ${todo.text}`}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M4 4L12 12M12 4L4 12"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>
      {error && <InlineError message={error} />}
    </div>
  );
}

export { TodoItem };
export type { TodoItemProps };
