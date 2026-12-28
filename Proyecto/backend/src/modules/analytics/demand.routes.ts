import type { FastifyInstance } from 'fastify';
import { registerReport } from '../sprint2/report.js';

export async function demandRoutes(app: FastifyInstance) {
  registerReport(app, 'demand', async () => {
    const { rows } = await app.db.query(
      `SELECT s.name AS specialty,z.name AS zone,sum(i.quantity)::int AS demand FROM order_items i JOIN orders o ON o.id=i.order_id JOIN catalog_items c ON c.id=i.catalog_item_id JOIN specialties s ON s.id=coalesce(i.specialty_id,c.specialty_id) JOIN zones z ON z.id=coalesce(i.zone_id,c.zone_id) WHERE o.status<>'CANCELLED' GROUP BY s.name,z.name ORDER BY demand DESC,s.name,z.name`,
    );

    return {
      title: 'Demanda por especialidad y zona',
      columns: ['Especialidad', 'Zona', 'Unidades contratadas'],
      rows: rows.map(r => [r.specialty, r.zone, r.demand]),
      chart: rows.map(r => ({
        label: r.specialty + ' / ' + r.zone,
        value: r.demand,
      })),
      chartUnit: 'Unidades',
    };
  });
}
