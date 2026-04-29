import type { FastifyInstance } from 'fastify';

export const healthRoutes = async (fastify: FastifyInstance): Promise<void> => {
  fastify.get('/api/health', async () => {
    return { status: 'ok' };
  });
};
