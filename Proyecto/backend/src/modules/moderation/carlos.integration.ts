import type { FastifyInstance } from 'fastify';
import { clientProfileRoutes } from './profile.routes.js';
import { clientIncidentRoutes } from './incidents.routes.js';
import { moderationRoutes } from './admin-moderation.routes.js';
import { adminCatalogRoutes } from './admin-catalog.routes.js';
import { usersReportRoutes } from '../analytics/users-report.routes.js';
import { incidentsReportRoutes } from '../analytics/incidents-report.routes.js';
export async function carlosSprint2(app:FastifyInstance){
 await app.register(clientProfileRoutes);await
app.register(clientIncidentRoutes);await app.register(moderationRoutes);await app.register(adminCatalogRoutes);await app.register(usersReportRoutes);await app.register(incidentsReportRoutes);
}
