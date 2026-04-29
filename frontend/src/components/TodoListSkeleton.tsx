import styles from './TodoListSkeleton.module.css';

function TodoListSkeleton(): React.JSX.Element {
  return (
    <div className={styles.container} role="status" aria-busy="true" aria-label="Loading todos">
      {[0, 1, 2].map(i => (
        <div key={i} className={styles.skeletonCard}>
          <div className={styles.skeletonCheckbox} />
          <div className={styles.skeletonText} />
        </div>
      ))}
    </div>
  );
}

export { TodoListSkeleton };
