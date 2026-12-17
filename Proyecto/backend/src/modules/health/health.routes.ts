import type { FastifyInstance } from 'fastify';

export function healthRoutes(
  app: FastifyInstance,
  checkDatabase: () => Promise<unknown>
) {
  app.get('/api/v1/health', async (_, reply) => {
    try {
      await checkDatabase();
      return {
        status: 'ok',
        service: 'fixhub-api',
        database: 'connected'
      };
    } catch {
      return reply.code(503).send({
        status: 'unavailable',
        service: 'fixhub-api',
        database: 'disconnected'
      });
    }
  });
}
