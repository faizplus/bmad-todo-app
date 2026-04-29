import { Heading } from '@radix-ui/themes';

import styles from './App.module.css';
import { TodoInput } from './components/TodoInput';
import { TodoList } from './components/TodoList';
import { TodoProvider } from './context/TodoContext';

function App(): React.JSX.Element {
  return (
    <TodoProvider>
      <div className={styles.container}>
        <Heading as="h1" size="6" className={styles.title}>
          Todo App
        </Heading>
        <TodoInput />
        <TodoList />
      </div>
    </TodoProvider>
  );
}

export { App };
