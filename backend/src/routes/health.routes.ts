import type { FastifyInstance } from 'fastify';

export const healthRoutes = async (fastify: FastifyInstance): Promise<void> => {
  fastify.get('/health', async () => {
    return { status: 'ok' };
  });
};
