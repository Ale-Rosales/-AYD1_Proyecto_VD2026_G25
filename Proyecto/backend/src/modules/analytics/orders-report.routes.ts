import type { FastifyInstance } from 'fastify';
import { registerReport } from '../sprint2/report.js';
import { money } from '../sprint2/rules.js';

export async function ordersReportRoutes(app: FastifyInstance) {
  registerReport(app, 'orders', async () => {
    const { rows } = await app.db.query(
      `SELECT o.id,o.status,o.created_at,o.total_cents,p.display_name AS provider,concat(c.first_name,' ',c.last_name) AS client,coalesce((SELECT string_agg(i.item_name,', ' ORDER BY i.id) FROM order_items i WHERE i.order_id=o.id),'') AS items FROM orders o JOIN provider_profiles p ON p.user_id=o.provider_id JOIN client_profiles c ON c.user_id=o.client_id ORDER BY o.created_at DESC,o.id`,
    );
    const state: Record<string, string> = {
      ACTIVE: 'Activa',
      IN_PROGRESS: 'En proceso',
      COMPLETED: 'Completada',
      CANCELLED: 'Cancelada',
    };

    return {
      title: 'Historial de órdenes',
      columns: [
        'Orden',
        'Fecha',
        'Estado',
        'Cliente',
        'Proveedor',
        'Servicios/kits',
        'Total',
      ],
      rows: rows.map(r => [
        r.id,
        new Date(r.created_at).toISOString().slice(0, 10),
        state[r.status],
        r.client,
        r.provider,
        r.items,
        money(r.total_cents),
      ]),
    };
  });
}
