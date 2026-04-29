import Fastify, { type FastifyInstance } from 'fastify';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

describe('Server', () => {
  let app: FastifyInstance;

  beforeEach(() => {
    app = Fastify();
    app.get('/api/health', async () => ({ status: 'ok' }));
  });

  afterEach(async () => {
    await app.close();
  });

  it('should respond to health check via inject()', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/health',
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ status: 'ok' });
  });
});
