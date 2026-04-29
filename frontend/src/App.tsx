import './App.css';

import { TodoProvider } from './context/TodoContext';

function App(): React.JSX.Element {
  return (
    <TodoProvider>
      <div>
        <h1>bmad-todo-app</h1>
      </div>
    </TodoProvider>
  );
}

export { App };
