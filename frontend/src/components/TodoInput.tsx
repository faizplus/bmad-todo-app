import { useRef, useState } from 'react';

import { useTodos } from '../context/TodoContext';
import styles from './TodoInput.module.css';

function TodoInput(): React.JSX.Element {
  const [inputValue, setInputValue] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const { addTodo } = useTodos();

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    const text = inputValue.trim();
    if (!text || isSubmitting) return;

    const previousText = text;
    setInputValue('');
    setIsSubmitting(true);

    try {
      await addTodo(text);
      inputRef.current?.focus();
    } catch {
      setInputValue(previousText);
      inputRef.current?.focus();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form aria-label="Add a new todo" onSubmit={handleSubmit}>
      <div className={styles.card}>
        <input
          ref={inputRef}
          type="text"
          className={styles.input}
          placeholder="What do you need to do?"
          aria-label="New todo text"
          value={inputValue}
          onChange={e => setInputValue(e.target.value)}
          disabled={isSubmitting}
          autoFocus
        />
      </div>
    </form>
  );
}

export { TodoInput };
