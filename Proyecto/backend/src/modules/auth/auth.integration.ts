import { sprint2Routes } from '../sprint2/sprint2.routes.js';
import { reviewsRoutes } from '../agenda/reviews.routes.js';
import { agendaRoutes } from '../agenda/agenda.routes.js';
import { couponRoutes } from '../coupons/coupon.routes.js';
import { providerReportRoutes } from '../provider-reports/report.routes.js';
import {
  catalogRoutes,
  catalogControlRoutes,
  catalogFileRoutes,
} from '../catalog/catalog.routes.js';
import { catalogImportRoutes } from '../catalog/catalog.import.js';
import type { FastifyInstance } from 'fastify';
import cookie from '@fastify/cookie';
import jwt from '@fastify/jwt';
import rateLimit from '@fastify/rate-limit';
import multipart from '@fastify/multipart';
import { authRoutes } from './auth.routes.js';
import {
  approvalRoutes,
  userRoutes,
  administratorRoutes,
} from '../admin/admin.routes.js';
import { fail } from './auth.validation.js';

export async function applicationModules(app: FastifyInstance) {
  const secret = process.env.JWT_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error('JWT_SECRET debe tener al menos 32 caracteres');
  }

  await app.register(cookie);

  await app.register(jwt, {
    secret,
    cookie: {
      cookieName: 'fixhub_session',
      signed: false,
    },
  });

  await app.register(rateLimit, { global: false });

  await app.register(multipart, {
    limits: {
      fileSize: 5 * 1024 * 1024,
      files: 12,
      fields: 30,
      parts: 42,
      fieldSize: 4096,
    },
  });

  app.addHook('onRequest', async (req) => {
    if (
      ['POST', 'PATCH', 'PUT', 'DELETE'].includes(req.method) &&
      req.headers.origin !==
        (process.env.APP_ORIGIN ?? 'http://localhost:8080')
    ) {
      fail(403, 'Origen no autorizado');
    }
  });

  await app.register(authRoutes);
  await app.register(approvalRoutes);
  await app.register(userRoutes);
  await app.register(administratorRoutes);
  await app.register(catalogRoutes);
  await app.register(catalogControlRoutes);
  await app.register(catalogFileRoutes);
  await app.register(catalogImportRoutes);
  await app.register(agendaRoutes);
  await app.register(reviewsRoutes);
  await app.register(couponRoutes);
  await app.register(providerReportRoutes);
  await app.register(sprint2Routes);
}
