import type { FastifyInstance } from 'fastify';
import { requireRole } from '../auth/auth.guard.js';
import { fail, uuid } from '../auth/auth.validation.js';
import { catalogFilters } from './market.rules.js';

const eligible = `i.status='ACTIVE' AND p.approval_status='APPROVED' AND u.email_verified_at IS NOT NULL AND (u.account_status='ACTIVE' OR (u.account_status='SUSPENDED' AND u.suspended_until<=now())) AND (i.stock IS NULL OR i.stock>0)`;

const from = `FROM catalog_items i JOIN provider_profiles p ON p.user_id=i.provider_id JOIN users u ON u.id=p.user_id JOIN zones z ON z.id=i.zone_id JOIN specialties s ON s.id=i.specialty_id
LEFT JOIN (SELECT o.provider_id,avg(r.rating)::float8 AS rating,count(*)::int AS reviews FROM reviews r JOIN orders o ON o.id=r.order_id WHERE o.status='COMPLETED' GROUP BY o.provider_id) score ON score.provider_id=i.provider_id`;

const filters = `AND ($1='' OR i.name ILIKE '%'||$1||'%') AND ($2='' OR p.display_name ILIKE '%'||$2||'%') AND ($3::int IS NULL OR i.zone_id=$3) AND ($4::int IS NULL OR i.specialty_id=$4)`;

export async function marketRoutes(app: FastifyInstance) {
  const guard = { preHandler: requireRole('CLIENT') };

  app.get('/api/v1/client/catalog', guard, async req => {
    const f = catalogFilters(req.query);
    const { rows } = await app.db.query(
      `SELECT i.id,i.name,i.description,i.kind,i.price_cents,i.stock,i.duration_minutes,i.provider_id,p.display_name AS provider_name,z.name AS zone,s.name AS specialty,score.rating,coalesce(score.reviews,0) AS reviews ${from} WHERE ${eligible} ${filters} ORDER BY ${f.order} LIMIT 24 OFFSET $5`,
      [...f.params, (f.page - 1) * 24],
    );
    const {
      rows: [count],
    } = await app.db.query(
      `SELECT count(*)::int AS total ${from} WHERE ${eligible} ${filters}`,
      [...f.params],
    );
    const top =
      f.params[2] || f.params[3]
        ? await app.db.query(
          `SELECT DISTINCT i.provider_id,p.display_name AS provider_name,score.rating,score.reviews ${from} WHERE ${eligible} AND score.rating IS NOT NULL AND ($1::int IS NULL OR i.zone_id=$1) AND ($2::int IS NULL OR i.specialty_id=$2) ORDER BY score.rating DESC,score.reviews DESC,p.display_name,i.provider_id LIMIT 3`,
          [f.params[2], f.params[3]],
        )
        : { rows: [] };

    return { items: rows, total: count.total, top: top.rows, page: f.page };
  });

  app.get('/api/v1/client/catalog/:id/photo', guard, async (req, reply) => {
    const {
      rows: [f],
    } = await app.db.query(
      `SELECT f.mime_type,f.content FROM catalog_items i JOIN provider_profiles p ON p.user_id=i.provider_id JOIN users u ON u.id=p.user_id JOIN files f ON f.id=i.photo_file_id WHERE i.id=$1 AND ${eligible}`,
      [uuid((req.params as { id: string }).id)],
    );

    if (!f) fail(404, 'Fotografía no disponible');
    return reply
      .type(f.mime_type)
      .header('X-Content-Type-Options', 'nosniff')
      .header('Cache-Control', 'private, no-store')
      .send(f.content);
  });
}
