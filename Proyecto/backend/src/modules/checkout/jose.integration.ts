import type { FastifyInstance } from 'fastify';
import { cartRoutes } from './cart.routes.js';
import { checkoutRoutes } from './checkout.routes.js';
import { revenueRoutes } from '../analytics/revenue.routes.js';
export async function joseSprint2(app:FastifyInstance){
 await app.register(cartRoutes);await app.register(checkoutRoutes);await app.register(revenueRoutes);
}
