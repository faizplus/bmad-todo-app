import SQL from '@nearform/sql';
import type { Todo, UpdateTodo } from '@shared/schemas/todo.js';
import type { Pool } from 'pg';

interface TodoRow {
  id: string;
  text: string;
  completed: boolean;
  created_at: Date;
}

const mapRow = (row: TodoRow): Todo => ({
  id: row.id,
  text: row.text,
  completed: row.completed,
  createdAt: row.created_at.toISOString(),
});

export const findAll = async (pool: Pool): Promise<Todo[]> => {
  const result = await pool.query<TodoRow>(
    SQL`SELECT id, text, completed, created_at FROM todos ORDER BY created_at ASC`,
  );
  return result.rows.map(mapRow);
};

export const findById = async (pool: Pool, id: string): Promise<Todo | null> => {
  const result = await pool.query<TodoRow>(
    SQL`SELECT id, text, completed, created_at FROM todos WHERE id = ${id}`,
  );
  if (result.rows.length === 0) {
    return null;
  }
  return mapRow(result.rows[0]);
};

export const create = async (pool: Pool, text: string): Promise<Todo> => {
  const result = await pool.query<TodoRow>(
    SQL`INSERT INTO todos (text) VALUES (${text}) RETURNING id, text, completed, created_at`,
  );
  if (result.rows.length === 0) {
    throw new Error('Failed to create todo: no rows returned');
  }
  return mapRow(result.rows[0]);
};

export const update = async (
  pool: Pool,
  id: string,
  data: UpdateTodo,
): Promise<Todo | null> => {
  const result = await pool.query<TodoRow>(
    SQL`UPDATE todos SET completed = ${data.completed} WHERE id = ${id} RETURNING id, text, completed, created_at`,
  );
  if (result.rows.length === 0) {
    return null;
  }
  return mapRow(result.rows[0]);
};

export const remove = async (pool: Pool, id: string): Promise<boolean> => {
  const result = await pool.query(
    SQL`DELETE FROM todos WHERE id = ${id}`,
  );
  return (result.rowCount ?? 0) > 0;
};
