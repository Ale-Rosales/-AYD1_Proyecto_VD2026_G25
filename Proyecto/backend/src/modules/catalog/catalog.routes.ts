import type { FastifyInstance } from 'fastify';
import { requireRole } from '../auth/auth.guard.js';
import { fail, object, uuid } from '../auth/auth.validation.js';
import { multipart } from '../auth/auth.upload.js';
import { transaction } from '../auth/auth.db.js';
import { validateCatalog } from './catalog.validation.js';
import { insertItem, insertPhoto } from './catalog.repository.js';

const protect = { preHandler: requireRole('PROVIDER') };

export async function catalogRoutes(app: FastifyInstance) {
  app.get('/api/v1/provider/catalog', protect, async (req) => {
    const q = object(req.query ?? {});
    const page = Number(q.page ?? 1);
    const limit = Number(q.limit ?? 20);
    const search =
      typeof q.search === 'string'
        ? q.search.trim().slice(0, 120)
        : '';

    if (
      !Number.isInteger(page) ||
      page < 1 ||
      page > 100000 ||
      !Number.isInteger(limit) ||
      limit < 1 ||
      limit > 100
    ) {
      fail(400, 'Paginación inválida');
    }

    const where =
      "WHERE provider_id=$1 AND status<>'DELETED' AND ($2='' OR name ILIKE '%'||$2||'%')";
    const { rows } = await app.db.query(
      `SELECT
        id,
        name,
        description,
        kind,
        specialty_id,
        zone_id,
        duration_minutes,
        price_cents,
        stock,
        status
      FROM catalog_items ${where}
      ORDER BY created_at DESC,id
      LIMIT $3 OFFSET $4`,
      [req.authUser.id, search, limit, (page - 1) * limit],
    );
    const {
      rows: [count],
    } = await app.db.query(
      `SELECT count(*) AS total FROM catalog_items ${where}`,
      [req.authUser.id, search],
    );

    return {
      items: rows,
      page,
      limit,
      total: Number(count.total),
    };
  });

  app.post('/api/v1/provider/catalog', protect, async (req, reply) => {
    const { fields, photo } = await multipart(req);
    if (!photo) {
      fail(400, 'Fotografía obligatoria');
    }
    const d = validateCatalog(fields);

    return reply.code(201).send(
      await transaction(app.db, (c) =>
        insertItem(c, req.authUser.id, d, photo),
      ),
    );
  });
}
