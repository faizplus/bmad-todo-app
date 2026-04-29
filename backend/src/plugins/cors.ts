import cors from '@fastify/cors';
import type { FastifyInstance } from 'fastify';
import fp from 'fastify-plugin';

const corsPluginHandler = async (fastify: FastifyInstance): Promise<void> => {
  await fastify.register(cors, {
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  });
};

export const corsPlugin = fp(corsPluginHandler, { name: 'cors' });
