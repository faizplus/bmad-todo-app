import styles from './InlineError.module.css';

interface InlineErrorProps {
  message: string | null | undefined;
}

function InlineError({ message }: InlineErrorProps): React.JSX.Element | null {
  if (!message) {
    return null;
  }

  return (
    <div className={styles.container} role="alert" aria-live="polite">
      <span className={styles.text}>{message}</span>
    </div>
  );
}

export { InlineError };
export type { InlineErrorProps };
