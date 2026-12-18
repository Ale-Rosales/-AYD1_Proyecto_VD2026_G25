import type { FastifyInstance } from 'fastify';
import { requireRole } from '../auth/auth.guard.js';
import {
  fail,
  field,
  object,
  uuid,
} from '../auth/auth.validation.js';

const guard = { preHandler: requireRole('PROVIDER') };

export async function reviewsRoutes(app: FastifyInstance) {
  app.get(
    '/api/v1/provider/reviews',
    guard,
    async (req) => {
      const q = object(req.query ?? {});
      const page = Number(q.page ?? 1);
      const limit = Number(q.limit ?? 20);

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

      const { rows } = await app.db.query(
        `SELECT
          r.id,
          r.rating,
          r.comment,
          r.created_at,
          concat(c.first_name,' ',c.last_name) AS client_name,
          rr.reply
        FROM reviews r
        JOIN orders o ON o.id=r.order_id
        JOIN client_profiles c ON c.user_id=o.client_id
        LEFT JOIN review_replies rr ON rr.review_id=r.id
        WHERE o.provider_id=$1 AND o.status='COMPLETED'
        ORDER BY r.created_at DESC,r.id
        LIMIT $2 OFFSET $3`,
        [req.authUser.id, limit, (page - 1) * limit],
      );

      const {
        rows: [count],
      } = await app.db.query(
        "SELECT count(*) AS total FROM reviews r JOIN orders o ON o.id=r.order_id WHERE o.provider_id=$1 AND o.status='COMPLETED'",
        [req.authUser.id],
      );

      return {
        items: rows,
        total: Number(count.total),
        page,
        limit,
      };
    },
  );

  app.post(
    '/api/v1/provider/reviews/:id/reply',
    guard,
    async (req) => {
      const id = uuid((req.params as { id: string }).id);
      const response = field(object(req.body), 'reply', 2000);
      const result = await app.db.query(
        `INSERT INTO review_replies(review_id,reply)
        SELECT r.id,$2
        FROM reviews r
        JOIN orders o ON o.id=r.order_id
        WHERE r.id=$1
          AND o.provider_id=$3
          AND o.status='COMPLETED'
        ON CONFLICT(review_id)
        DO UPDATE SET
          reply=excluded.reply,
          updated_at=now()
        RETURNING review_id`,
        [id, response, req.authUser.id],
      );

      if (!result.rowCount) {
        fail(404, 'Reseña no encontrada');
      }

      return { ok: true };
    },
  );
}
