import type { FastifyInstance } from 'fastify';
import { requireRole } from '../auth/auth.guard.js';
import { fail, object, uuid } from '../auth/auth.validation.js';
import { couponInput } from './coupon.rules.js';

const guard = { preHandler: requireRole('PROVIDER') };
const projections = `id, code, discount_percent AS "discountPercent",
 starts_on::text AS "startsOn", ends_on::text AS "endsOn", enabled,
 CASE WHEN NOT enabled THEN 'DISABLED'
 WHEN (now() AT TIME ZONE 'America/Guatemala')::date < starts_on THEN 'SCHEDULED'
 WHEN (now() AT TIME ZONE 'America/Guatemala')::date > ends_on THEN 'EXPIRED'
 ELSE 'ACTIVE' END AS state`;

export async function couponRoutes(app: FastifyInstance) {
  app.get('/api/v1/provider/coupons', guard, async req => {
    const { rows } = await app.db.query(`SELECT ${projections} FROM coupons
      WHERE provider_id=$1 ORDER BY created_at DESC,id`, [req.authUser.id]);
    return { items: rows };
  });

  app.post('/api/v1/provider/coupons', guard, async (req, reply) => {
    const input = couponInput(req.body);
    const { rows: [coupon] } = await app.db.query(`INSERT INTO coupons
      (provider_id,code,discount_percent,starts_on,ends_on)
      VALUES ($1,$2,$3,$4,$5) RETURNING ${projections}`,
      [req.authUser.id,input.code,input.discountPercent,input.startsOn,input.endsOn]);
    return reply.code(201).send(coupon);
  });

  app.patch('/api/v1/provider/coupons/:id/status', guard, async req => {
    const id = uuid((req.params as { id: string }).id);
    const enabled = object(req.body).enabled;
    if (typeof enabled !== 'boolean') fail(400, 'Estado inválido');
    const { rows: [coupon] } = await app.db.query(`UPDATE coupons
      SET enabled=$3, updated_at=now() WHERE id=$1 AND provider_id=$2
      RETURNING ${projections}`, [id,req.authUser.id,enabled]);
    if (!coupon) fail(404, 'Cupón no encontrado');
    return coupon;
  });
}
