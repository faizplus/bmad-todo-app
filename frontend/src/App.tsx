import './App.css';

import { TodoList } from './components/TodoList';
import { TodoProvider } from './context/TodoContext';

function App(): React.JSX.Element {
  return (
    <TodoProvider>
      <div>
        <h1>bmad-todo-app</h1>
        <TodoList />
      </div>
    </TodoProvider>
  );
}

export { App };
