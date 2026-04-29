import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';

import { buildApp } from '../app.js';

const TEST_DATABASE_URL = 'postgresql://postgres:postgres@localhost:5432/bmad_todo_test';

describe('todos routes', () => {
  let app: Awaited<ReturnType<typeof buildApp>>;

  beforeAll(async () => {
    process.env.DATABASE_URL = TEST_DATABASE_URL;
    app = await buildApp({ logger: false });
    await app.ready();
  });

  afterEach(async () => {
    await app.pg.query('DELETE FROM todos');
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /api/todos', () => {
    it('creates a todo and returns 201 with data envelope', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/todos',
        payload: { text: 'Buy milk' },
      });

      expect(response.statusCode).toBe(201);
      const body = response.json();
      expect(body.data).toMatchObject({
        text: 'Buy milk',
        completed: false,
      });
      expect(body.data.id).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/,
      );
      expect(body.data.createdAt).toBeDefined();
    });

    it('returns 400 when text is empty', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/todos',
        payload: { text: '' },
      });

      expect(response.statusCode).toBe(400);
      const body = response.json();
      expect(body.error).toBeDefined();
      expect(typeof body.error).toBe('string');
    });

    it('returns 400 when text is whitespace only', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/todos',
        payload: { text: '   ' },
      });

      expect(response.statusCode).toBe(400);
      const body = response.json();
      expect(body.error).toBeDefined();
    });
  });

  describe('GET /api/todos', () => {
    it('returns 200 with empty array when no todos', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/todos',
      });

      expect(response.statusCode).toBe(200);
      const body = response.json();
      expect(body.data).toEqual([]);
    });

    it('returns todos ordered by createdAt ASC', async () => {
      await app.inject({
        method: 'POST',
        url: '/api/todos',
        payload: { text: 'First todo' },
      });
      await app.inject({
        method: 'POST',
        url: '/api/todos',
        payload: { text: 'Second todo' },
      });

      const response = await app.inject({
        method: 'GET',
        url: '/api/todos',
      });

      expect(response.statusCode).toBe(200);
      const body = response.json();
      expect(body.data).toHaveLength(2);
      expect(body.data[0].text).toBe('First todo');
      expect(body.data[1].text).toBe('Second todo');
      expect(new Date(body.data[0].createdAt).getTime()).toBeLessThanOrEqual(
        new Date(body.data[1].createdAt).getTime(),
      );
    });
  });

  describe('PATCH /api/todos/:id', () => {
    it('updates a todo and returns 200 with data envelope', async () => {
      const createRes = await app.inject({
        method: 'POST',
        url: '/api/todos',
        payload: { text: 'Toggle me' },
      });
      const { id } = createRes.json().data;

      const response = await app.inject({
        method: 'PATCH',
        url: `/api/todos/${id}`,
        payload: { completed: true },
      });

      expect(response.statusCode).toBe(200);
      const body = response.json();
      expect(body.data).toMatchObject({
        id,
        text: 'Toggle me',
        completed: true,
      });
    });

    it('returns 404 for non-existent todo', async () => {
      const response = await app.inject({
        method: 'PATCH',
        url: '/api/todos/00000000-0000-0000-0000-000000000000',
        payload: { completed: true },
      });

      expect(response.statusCode).toBe(404);
      const body = response.json();
      expect(body.error).toBe('Todo not found');
    });

    it('returns 400 for invalid UUID param', async () => {
      const response = await app.inject({
        method: 'PATCH',
        url: '/api/todos/not-a-uuid',
        payload: { completed: true },
      });

      expect(response.statusCode).toBe(400);
      const body = response.json();
      expect(body.error).toBeDefined();
    });
  });

  describe('DELETE /api/todos/:id', () => {
    it('deletes a todo and returns 204', async () => {
      const createRes = await app.inject({
        method: 'POST',
        url: '/api/todos',
        payload: { text: 'Delete me' },
      });
      const { id } = createRes.json().data;

      const response = await app.inject({
        method: 'DELETE',
        url: `/api/todos/${id}`,
      });

      expect(response.statusCode).toBe(204);

      // Verify it's gone
      const getRes = await app.inject({
        method: 'GET',
        url: '/api/todos',
      });
      expect(getRes.json().data).toHaveLength(0);
    });

    it('returns 404 for non-existent todo', async () => {
      const response = await app.inject({
        method: 'DELETE',
        url: '/api/todos/00000000-0000-0000-0000-000000000000',
      });

      expect(response.statusCode).toBe(404);
      const body = response.json();
      expect(body.error).toBe('Todo not found');
    });
  });
});
