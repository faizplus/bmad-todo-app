const API_URL = 'http://localhost:5173/api';

interface Todo {
  id: string;
  text: string;
  completed: boolean;
  created_at: string;
}

interface TodoResponse {
  data: Todo[];
}

interface SingleTodoResponse {
  data: Todo;
}

export async function resetDatabase(): Promise<void> {
  const response = await fetch(`${API_URL}/todos`);
  if (!response.ok) {
    throw new Error(`resetDatabase: GET /todos failed with status ${response.status}`);
  }
  const { data: todos } = (await response.json()) as TodoResponse;

  for (const todo of todos) {
    const deleteRes = await fetch(`${API_URL}/todos/${todo.id}`, { method: 'DELETE' });
    if (!deleteRes.ok) {
      throw new Error(`resetDatabase: DELETE /todos/${todo.id} failed with status ${deleteRes.status}`);
    }
  }
}

export async function seedTodo(text: string): Promise<Todo> {
  const response = await fetch(`${API_URL}/todos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });
  if (!response.ok) {
    throw new Error(`seedTodo: POST /todos failed with status ${response.status}`);
  }
  const { data } = (await response.json()) as SingleTodoResponse;
  return data;
}

export async function verifyStackHealth(): Promise<void> {
  try {
    const response = await fetch(`${API_URL}/health`);
    if (!response.ok) {
      throw new Error(`Health check returned status ${response.status}`);
    }
  } catch (error) {
    throw new Error(`Stack is not healthy — ensure Docker Compose is running: ${error instanceof Error ? error.message : error}`);
  }
}
