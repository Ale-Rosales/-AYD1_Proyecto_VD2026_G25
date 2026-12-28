import type { FastifyInstance } from 'fastify';
import { requireRole } from '../auth/auth.guard.js';
import { fail, field, object, uuid } from '../auth/auth.validation.js';
import { transaction } from '../auth/auth.db.js';
import { cancelOrder } from './cancel.js';
import { canClientCancel } from '../sprint2/rules.js';

export async function clientOrdersRoutes(app: FastifyInstance) {
  const guard = { preHandler: requireRole('CLIENT') };

  app.get('/api/v1/client/orders', guard, async req => {
    const q = object(req.query ?? {}),
      status = q.status ?? '',
      page = Number(q.page ?? 1);

    if (
      !['', 'ACTIVE', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'].includes(
        String(status),
      ) ||
      !Number.isSafeInteger(page) ||
      page < 1 ||
      page > 100000
    ) {
      fail(400, 'Filtro inválido');
    }

    const where = "WHERE o.client_id=$1 AND ($2='' OR o.status=$2)";
    const { rows } = await app.db.query(
      `SELECT o.id,o.status,o.created_at,o.total_cents,o.discount_cents,o.cancellation_reason,p.display_name AS provider_name,pay.method,pay.refunded_at,r.rating,r.comment,rr.reply,(SELECT min(starts_at) FROM appointments WHERE order_id=o.id) AS starts_at,COALESCE((SELECT json_agg(json_build_object('name',i.item_name,'quantity',i.quantity)) FROM order_items i WHERE i.order_id=o.id),'[]'::json) AS items FROM orders o JOIN provider_profiles p ON p.user_id=o.provider_id LEFT JOIN payments pay ON pay.order_id=o.id LEFT JOIN reviews r ON r.order_id=o.id LEFT JOIN review_replies rr ON rr.review_id=r.id ${where} ORDER BY o.created_at DESC,o.id LIMIT 20 OFFSET $3`,
      [req.authUser.id, status, (page - 1) * 20],
    );
    const {
      rows: [count],
    } = await app.db.query(
      `SELECT count(*)::int AS total FROM orders o ${where}`,
      [req.authUser.id, status],
    );

    return {
      items: rows.map(o => ({
        ...o,
        canCancel: canClientCancel(
          o.status,
          o.starts_at ? new Date(o.starts_at) : null,
          new Date(o.created_at),
        ),
      })),
      total: count.total,
    };
  });

  app.post('/api/v1/client/orders/:id/cancel', guard, async req => {
    const id = uuid((req.params as { id: string }).id),
      reason = field(object(req.body), 'reason', 500);
    const result = await transaction(app.db, c =>
      cancelOrder(c, id, req.authUser.id, 'CLIENT', reason),
    );

    return { ok: true, refunded: result.refunded, amount: result.amount };
  });

  app.post('/api/v1/client/orders/:id/review', guard, async req => {
    const id = uuid((req.params as { id: string }).id),
      data = object(req.body),
      rating = data.rating,
      comment = field(data, 'comment', 2000);

    if (
      typeof rating !== 'number' ||
      !Number.isInteger(rating) ||
      rating < 1 ||
      rating > 5
    ) {
      fail(400, 'Calificación entre 1 y 5');
    }

    await transaction(app.db, async c => {
      const {
        rows: [o],
      } = await c.query(
        'SELECT status FROM orders WHERE id=$1 AND client_id=$2 FOR UPDATE',
        [id, req.authUser.id],
      );

      if (!o) fail(404, 'Orden no encontrada');
      if (o.status !== 'COMPLETED') {
        fail(409, 'Solo puedes reseñar órdenes completadas');
      }

      await c.query(
        'INSERT INTO reviews(order_id,rating,comment) VALUES($1,$2,$3)',
        [id, rating, comment],
      );
    });

    return { ok: true };
  });
}
