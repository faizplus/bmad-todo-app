import { createTodoSchema, updateTodoSchema } from '@shared/schemas/todo.js';
import type { FastifyInstance, FastifyRequest } from 'fastify';
import { z } from 'zod';

import * as todosRepository from '../repositories/todos.repository.js';

const paramsSchema = z.object({
  id: z.string().uuid(),
});

export const todosRoutes = async (fastify: FastifyInstance): Promise<void> => {
  fastify.get('/todos', async (_request, reply) => {
    const todos = await todosRepository.findAll(fastify.pg);
    return reply.status(200).send({ data: todos });
  });

  fastify.post(
    '/todos',
    { schema: { body: createTodoSchema } },
    async (request: FastifyRequest<{ Body: z.infer<typeof createTodoSchema> }>, reply) => {
      const { text } = request.body;
      const todo = await todosRepository.create(fastify.pg, text);
      return reply.status(201).send({ data: todo });
    },
  );

  fastify.patch(
    '/todos/:id',
    { schema: { params: paramsSchema, body: updateTodoSchema } },
    async (request: FastifyRequest<{ Params: z.infer<typeof paramsSchema>; Body: z.infer<typeof updateTodoSchema> }>, reply) => {
      const { id } = request.params;
      const body = request.body;
      const todo = await todosRepository.update(fastify.pg, id, body);
      if (!todo) {
        return reply.status(404).send({ error: 'Todo not found' });
      }
      return reply.status(200).send({ data: todo });
    },
  );

  fastify.delete(
    '/todos/:id',
    { schema: { params: paramsSchema } },
    async (request: FastifyRequest<{ Params: z.infer<typeof paramsSchema> }>, reply) => {
      const { id } = request.params;
      const removed = await todosRepository.remove(fastify.pg, id);
      if (!removed) {
        return reply.status(404).send({ error: 'Todo not found' });
      }
      return reply.status(204).send();
    },
  );

  fastify.setErrorHandler((error, request, reply) => {
    if (error instanceof Error && 'validation' in error) {
      return reply.status(400).send({ error: error.message });
    }
    request.log.error(error);
    return reply.status(500).send({ error: 'Internal server error' });
  });
};
