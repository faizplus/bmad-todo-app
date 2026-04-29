import './App.css';

import { TodoInput } from './components/TodoInput';
import { TodoList } from './components/TodoList';
import { TodoProvider } from './context/TodoContext';

function App(): React.JSX.Element {
  return (
    <TodoProvider>
      <div>
        <TodoInput />
        <TodoList />
      </div>
    </TodoProvider>
  );
}

export { App };
