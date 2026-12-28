import type { FastifyInstance } from 'fastify';
import { marketRoutes } from './market.routes.js';
import { clientOrdersRoutes } from '../client-orders/orders.routes.js';
import { demandRoutes } from '../analytics/demand.routes.js';
import { ordersReportRoutes } from '../analytics/orders-report.routes.js';

export async function reneSprint2(app: FastifyInstance) {
  await app.register(marketRoutes);
  await app.register(clientOrdersRoutes);
  await app.register(demandRoutes);
  await app.register(ordersReportRoutes);
}
