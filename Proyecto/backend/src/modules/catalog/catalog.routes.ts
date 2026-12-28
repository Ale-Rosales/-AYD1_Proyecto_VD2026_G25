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

export async function catalogControlRoutes(app: FastifyInstance) {
  app.patch(
    '/api/v1/provider/catalog/:id',
    protect,
    async (req) => {
      const id = uuid((req.params as { id: string }).id);
      const { fields, photo } = await multipart(req);
      const d = validateCatalog(fields);

      await transaction(app.db, async (c) => {
        const {
          rows: [item],
        } = await c.query(
          "SELECT photo_file_id FROM catalog_items WHERE id=$1 AND provider_id=$2 AND status<>'DELETED' FOR UPDATE",
          [id, req.authUser.id],
        );
        if (!item) {
          fail(404, 'Elemento no encontrado');
        }

        const f = photo
          ? await insertPhoto(c, req.authUser.id, photo)
          : item.photo_file_id;

        await c.query(
          'UPDATE catalog_items SET name=$3,description=$4,kind=$5,specialty_id=$6,zone_id=$7,duration_minutes=$8,price_cents=$9,stock=$10,photo_file_id=$11,updated_at=now() WHERE id=$1 AND provider_id=$2',
          [
            id,
            req.authUser.id,
            d.name,
            d.description,
            d.kind,
            d.specialtyId,
            d.zoneId,
            d.durationMinutes,
            d.priceCents,
            d.stock,
            f,
          ],
        );
      });

      return { ok: true };
    },
  );

  app.patch(
    '/api/v1/provider/catalog/:id/status',
    protect,
    async (req) => {
      const id = uuid((req.params as { id: string }).id);
      const status = object(req.body).status;

      if (status !== 'ACTIVE' && status !== 'SUSPENDED') {
        fail(400, 'Estado inválido');
      }

      const r = await app.db.query(
        "UPDATE catalog_items SET status=$3,updated_at=now() WHERE id=$1 AND provider_id=$2 AND status<>'DELETED'",
        [id, req.authUser.id, status],
      );
      if (!r.rowCount) {
        fail(404, 'Elemento no encontrado');
      }

      return { ok: true };
    },
  );
}

export async function catalogFileRoutes(app: FastifyInstance) {
  app.delete(
    '/api/v1/provider/catalog/:id',
    protect,
    async (req) => {
      const id = uuid((req.params as { id: string }).id);
      const r = await app.db.query(
        "UPDATE catalog_items SET status='DELETED',updated_at=now() WHERE id=$1 AND provider_id=$2 AND status<>'DELETED'",
        [id, req.authUser.id],
      );
      if (!r.rowCount) {
        fail(404, 'Elemento no encontrado');
      }

      return { ok: true };
    },
  );

  app.get(
    '/api/v1/provider/catalog/:id/photo',
    protect,
    async (req, reply) => {
      const id = uuid((req.params as { id: string }).id);
      const {
        rows: [f],
      } = await app.db.query(
        "SELECT f.mime_type,f.content FROM catalog_items i JOIN files f ON f.id=i.photo_file_id WHERE i.id=$1 AND i.provider_id=$2 AND i.status<>'DELETED'",
        [id, req.authUser.id],
      );
      if (!f) {
        fail(404, 'Fotografía no encontrada');
      }

      return reply
        .type(f.mime_type)
        .header('X-Content-Type-Options', 'nosniff')
        .header('Cache-Control', 'private, no-store')
        .send(f.content);
    },
  );
}
