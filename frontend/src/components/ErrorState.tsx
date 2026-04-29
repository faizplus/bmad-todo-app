import { Button } from '@radix-ui/themes';

import styles from './ErrorState.module.css';

interface ErrorStateProps {
  message: string;
  onRetry: () => void;
}

function ErrorState({ message, onRetry }: ErrorStateProps): React.JSX.Element {
  return (
    <div className={styles.container} role="alert">
      <p className={styles.message}>{message}</p>
      <Button variant="solid" color="indigo" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}

export { ErrorState };
export type { ErrorStateProps };
