import styles from './EmptyState.module.css';

function EmptyState(): React.JSX.Element {
  return (
    <div className={styles.container}>
      <p className={styles.primaryText}>What do you need to do?</p>
      <p className={styles.helperText}>Add your first todo above</p>
    </div>
  );
}

export { EmptyState };
