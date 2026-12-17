import type { FastifyInstance } from 'fastify';

export function referenceRoutes(app: FastifyInstance) {
  app.get('/api/v1/reference/zones', async () => {
    const result = await app.db.query('SELECT id, name FROM zones ORDER BY name');
    return { items: result.rows };
  });

  app.get('/api/v1/reference/specialties', async () => {
    const result = await app.db.query('SELECT id, name FROM specialties ORDER BY name');
    return { items: result.rows };
  });
}
