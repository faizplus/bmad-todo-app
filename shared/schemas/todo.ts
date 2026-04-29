import { z } from 'zod';

export const todoSchema = z.object({
  id: z.string().uuid(),
  text: z.string().min(1),
  completed: z.boolean(),
  createdAt: z.string().datetime(),
});

export const createTodoSchema = z.object({
  text: z.string().trim().min(1).max(1000),
});

export const updateTodoSchema = z.object({
  completed: z.boolean(),
});

export type Todo = z.infer<typeof todoSchema>;
export type CreateTodo = z.infer<typeof createTodoSchema>;
export type UpdateTodo = z.infer<typeof updateTodoSchema>;
