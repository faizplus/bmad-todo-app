import pg from 'pg';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';

import * as todosRepository from './todos.repository.js';

const TEST_DATABASE_URL = 'postgresql://postgres:postgres@localhost:5432/bmad_todo_test';
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

describe('todos repository', () => {
  let pool: pg.Pool;

  beforeAll(() => {
    pool = new pg.Pool({ connectionString: TEST_DATABASE_URL });
  });

  afterEach(async () => {
    await pool.query('TRUNCATE todos');
  });

  afterAll(async () => {
    await pool.end();
  });

  describe('findAll', () => {
    it('returns empty array when table is empty', async () => {
      const todos = await todosRepository.findAll(pool);
      expect(todos).toEqual([]);
    });

    it('returns todos ordered by created_at ASC', async () => {
      await todosRepository.create(pool, 'First todo');
      await todosRepository.create(pool, 'Second todo');
      await todosRepository.create(pool, 'Third todo');

      const todos = await todosRepository.findAll(pool);

      expect(todos).toHaveLength(3);
      expect(todos[0].text).toBe('First todo');
      expect(todos[1].text).toBe('Second todo');
      expect(todos[2].text).toBe('Third todo');
      expect(new Date(todos[0].createdAt).getTime()).toBeLessThanOrEqual(
        new Date(todos[1].createdAt).getTime(),
      );
      expect(new Date(todos[1].createdAt).getTime()).toBeLessThanOrEqual(
        new Date(todos[2].createdAt).getTime(),
      );
    });
  });

  describe('create', () => {
    it('returns a Todo with UUID id, correct text, completed false, and valid createdAt', async () => {
      const todo = await todosRepository.create(pool, 'Buy milk');

      expect(todo.id).toMatch(UUID_REGEX);
      expect(todo.text).toBe('Buy milk');
      expect(todo.completed).toBe(false);
      expect(new Date(todo.createdAt).toISOString()).toBe(todo.createdAt);
    });
  });

  describe('findById', () => {
    it('returns the correct todo when it exists', async () => {
      const created = await todosRepository.create(pool, 'Find me');

      const found = await todosRepository.findById(pool, created.id);

      expect(found).toEqual(created);
    });

    it('returns null for non-existent UUID', async () => {
      const found = await todosRepository.findById(pool, '00000000-0000-0000-0000-000000000000');

      expect(found).toBeNull();
    });
  });

  describe('update', () => {
    it('sets completed to true and returns updated todo', async () => {
      const created = await todosRepository.create(pool, 'Toggle me');

      const updated = await todosRepository.update(pool, created.id, { completed: true });

      expect(updated).not.toBeNull();
      expect(updated!.id).toBe(created.id);
      expect(updated!.text).toBe('Toggle me');
      expect(updated!.completed).toBe(true);
      expect(updated!.createdAt).toBe(created.createdAt);
    });

    it('returns null for non-existent UUID', async () => {
      const updated = await todosRepository.update(pool, '00000000-0000-0000-0000-000000000000', {
        completed: true,
      });

      expect(updated).toBeNull();
    });
  });

  describe('remove', () => {
    it('returns true and deletes the todo', async () => {
      const created = await todosRepository.create(pool, 'Delete me');

      const removed = await todosRepository.remove(pool, created.id);

      expect(removed).toBe(true);

      const found = await todosRepository.findById(pool, created.id);
      expect(found).toBeNull();
    });

    it('returns false for non-existent UUID', async () => {
      const removed = await todosRepository.remove(pool, '00000000-0000-0000-0000-000000000000');

      expect(removed).toBe(false);
    });
  });

  describe('data isolation', () => {
    it('each test sees a clean state after truncation', async () => {
      // This test verifies the afterEach truncation works:
      // if a previous test left data, this would fail
      const todos = await todosRepository.findAll(pool);
      expect(todos).toEqual([]);

      // Create data in this test
      await todosRepository.create(pool, 'Isolation test');
      const afterCreate = await todosRepository.findAll(pool);
      expect(afterCreate).toHaveLength(1);
    });
  });
});
