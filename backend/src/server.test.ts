import type { FastifyInstance } from 'fastify';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { buildApp } from './app.js';

describe('App (buildApp factory)', () => {
  let app: FastifyInstance;

  beforeEach(async () => {
    app = await buildApp({ logger: false });
  });

  afterEach(async () => {
    await app.close();
  });

  it('should respond to GET /api/health with 200 and { status: "ok" }', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/health',
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ status: 'ok' });
  });

  it('should include CORS headers in response', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/health',
      headers: {
        origin: 'http://localhost:5173',
      },
    });

    expect(response.headers['access-control-allow-origin']).toBe(
      'http://localhost:5173',
    );
  });

  it('should return CORS headers for configured origin', async () => {
    vi.stubEnv('CORS_ORIGIN', 'http://example.com');
    const customApp = await buildApp({ logger: false });

    const response = await customApp.inject({
      method: 'GET',
      url: '/api/health',
      headers: {
        origin: 'http://example.com',
      },
    });

    expect(response.headers['access-control-allow-origin']).toBe(
      'http://example.com',
    );

    vi.unstubAllEnvs();
    await customApp.close();
  });

  it('should have logger enabled by default', async () => {
    const appWithLogger = await buildApp();
    expect(appWithLogger.log.level).not.toBe('silent');
    await appWithLogger.close();
  });
});
