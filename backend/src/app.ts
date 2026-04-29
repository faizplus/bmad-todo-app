import Fastify, { type FastifyInstance } from 'fastify';
import {
  serializerCompiler,
  validatorCompiler,
  type ZodTypeProvider,
} from 'fastify-type-provider-zod';

import { corsPlugin } from './plugins/cors.js';
import { databasePlugin } from './plugins/database.js';
import { healthRoutes } from './routes/health.routes.js';
import { todosRoutes } from './routes/todos.routes.js';

export interface BuildAppOptions {
  logger?: boolean;
}

export const buildApp = async (
  options: BuildAppOptions = {},
): Promise<FastifyInstance> => {
  const { logger = true } = options;
  const fastify = Fastify({ logger }).withTypeProvider<ZodTypeProvider>();
  fastify.setValidatorCompiler(validatorCompiler);
  fastify.setSerializerCompiler(serializerCompiler);

  await fastify.register(corsPlugin);
  await fastify.register(databasePlugin);
  await fastify.register(healthRoutes, { prefix: '/api' });
  await fastify.register(todosRoutes, { prefix: '/api' });

  return fastify;
};
