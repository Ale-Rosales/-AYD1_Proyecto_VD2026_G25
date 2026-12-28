import Fastify from 'fastify';
import type { FastifyError } from 'fastify';
import { createPool } from './database/pool.js';
import { healthRoutes } from './modules/health/health.routes.js';
import { referenceRoutes } from './modules/reference/reference.routes.js';
import { applicationModules } from './modules/auth/auth.integration.js';

interface AppOptions {
  databaseUrl: string;
  logger?: boolean;
  checkDatabase?: () => Promise<unknown>;
}

export function buildApp(options: AppOptions) {
  const app = Fastify({
    logger: options.logger ?? false,
    bodyLimit: 1024 * 1024
  });
  const pool = createPool(options.databaseUrl);
  app.decorate('db', pool);

  pool.on('error', (error) => app.log.error(error, 'Idle database connection error'));
  app.addHook('onClose', async () => { await pool.end(); });

  app.setNotFoundHandler((_, reply) => reply.code(404).send({
    code: 'NOT_FOUND', message: 'Recurso no encontrado'
  }));

  app.setErrorHandler((error, _, reply) => {
    const failure = error as FastifyError;
    if (failure.validation) {
      return reply.code(400).send({ code: 'VALIDATION_ERROR', message: 'Datos inválidos' });
    }
    const status = failure.statusCode ?? 500;
    if ((status >= 400 && status < 500) || failure.code === 'FIXHUB_INPUT') {
      return reply.code(status).send({ code: failure.code ?? 'REQUEST_ERROR', message: failure.code === 'FIXHUB_INPUT' ? failure.message : 'Solicitud no válida' });
    }
    if (failure.code === '23505') return reply.code(409).send({code:'CONFLICT',message:'Ya existe un registro con esos datos'});
    if (failure.code === '23503') return reply.code(400).send({code:'INVALID_REFERENCE',message:'Referencia inválida'});
    app.log.error(error);
    return reply.code(500).send({ code: 'INTERNAL_ERROR', message: 'Error interno del servidor' });
  });

  healthRoutes(app, options.checkDatabase ?? (() => pool.query('SELECT 1')));
  referenceRoutes(app);
  void app.register(applicationModules);
  return app;
}
