import { describe, expect, it } from 'vitest';

import { createTodoSchema, todoSchema, updateTodoSchema } from './todo';

describe('todoSchema', () => {
  const validTodo = {
    id: '550e8400-e29b-41d4-a716-446655440000',
    text: 'Buy milk',
    completed: false,
    createdAt: '2026-04-29T10:30:00.000Z',
  };

  it('accepts a valid todo', () => {
    expect(todoSchema.parse(validTodo)).toEqual(validTodo);
  });

  it('rejects missing id', () => {
    const { id: _, ...noId } = validTodo;
    expect(() => todoSchema.parse(noId)).toThrow();
  });

  it('rejects non-UUID id', () => {
    expect(() => todoSchema.parse({ ...validTodo, id: '123' })).toThrow();
  });

  it('rejects empty text', () => {
    expect(() => todoSchema.parse({ ...validTodo, text: '' })).toThrow();
  });

  it('rejects missing text', () => {
    const { text: _, ...noText } = validTodo;
    expect(() => todoSchema.parse(noText)).toThrow();
  });

  it('rejects non-boolean completed', () => {
    expect(() => todoSchema.parse({ ...validTodo, completed: 'yes' })).toThrow();
  });

  it('rejects missing completed', () => {
    const { completed: _, ...noCompleted } = validTodo;
    expect(() => todoSchema.parse(noCompleted)).toThrow();
  });

  it('rejects invalid datetime for createdAt', () => {
    expect(() => todoSchema.parse({ ...validTodo, createdAt: 'not-a-date' })).toThrow();
  });

  it('rejects missing createdAt', () => {
    const { createdAt: _, ...noCreatedAt } = validTodo;
    expect(() => todoSchema.parse(noCreatedAt)).toThrow();
  });
});

describe('createTodoSchema', () => {
  it('accepts valid text', () => {
    expect(createTodoSchema.parse({ text: 'Buy milk' })).toEqual({ text: 'Buy milk' });
  });

  it('rejects empty text', () => {
    expect(() => createTodoSchema.parse({ text: '' })).toThrow();
  });

  it('rejects missing text', () => {
    expect(() => createTodoSchema.parse({})).toThrow();
  });

  it('strips extra fields', () => {
    const result = createTodoSchema.parse({ text: 'Buy milk', completed: true });
    expect(result).toEqual({ text: 'Buy milk' });
  });
});

describe('updateTodoSchema', () => {
  it('accepts boolean true', () => {
    expect(updateTodoSchema.parse({ completed: true })).toEqual({ completed: true });
  });

  it('accepts boolean false', () => {
    expect(updateTodoSchema.parse({ completed: false })).toEqual({ completed: false });
  });

  it('rejects non-boolean completed', () => {
    expect(() => updateTodoSchema.parse({ completed: 1 })).toThrow();
  });

  it('rejects missing completed', () => {
    expect(() => updateTodoSchema.parse({})).toThrow();
  });

  it('strips extra fields', () => {
    const result = updateTodoSchema.parse({ completed: true, text: 'hack' });
    expect(result).toEqual({ completed: true });
  });
});
