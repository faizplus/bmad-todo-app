import Fastify, { type FastifyInstance } from 'fastify';

import { corsPlugin } from './plugins/cors.js';
import { healthRoutes } from './routes/health.routes.js';

export interface BuildAppOptions {
  logger?: boolean;
}

export const buildApp = async (
  options: BuildAppOptions = {},
): Promise<FastifyInstance> => {
  const { logger = true } = options;
  const fastify = Fastify({ logger });

  await fastify.register(corsPlugin);
  await fastify.register(healthRoutes, { prefix: '/api' });

  return fastify;
};
