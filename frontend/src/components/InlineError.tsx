import { Text } from '@radix-ui/themes';

import styles from './InlineError.module.css';

interface InlineErrorProps {
  message: string | null | undefined;
}

function InlineError({ message }: InlineErrorProps): React.JSX.Element | null {
  if (!message) {
    return null;
  }

  return (
    <div className={styles.container} role="status" aria-live="polite">
      <Text size="1" color="red">{message}</Text>
    </div>
  );
}

export { InlineError };
export type { InlineErrorProps };
