import type { FastifyInstance } from 'fastify';
import { requireRole } from '../auth/auth.guard.js';
import { fail } from '../auth/auth.validation.js';
import { image, type ImageFile } from '../auth/auth.upload.js';
import { transaction } from '../auth/auth.db.js';
import { insertItem } from './catalog.repository.js';
import { csvTemplate, parseCatalogCsv } from './catalog.csv.js';

const protect = { preHandler: requireRole('PROVIDER') };

export async function catalogImportRoutes(app: FastifyInstance) {
  app.get(
    '/api/v1/provider/catalog/csv-template',
    protect,
    async (_, reply) =>
      reply
        .type('text/csv; charset=utf-8')
        .header(
          'Content-Disposition',
          'attachment; filename="catalogo.csv"',
        )
        .send(csvTemplate),
  );

  app.post(
    '/api/v1/provider/catalog/import',
    protect,
    async (req, reply) => {
      if (!req.isMultipart()) {
        fail(400, 'Se requiere CSV y fotografías');
      }

      let csv: Buffer | undefined;
      let total = 0;
      const photos = new Map<string, ImageFile>();

      for await (const part of req.parts({
        limits: {
          files: 11,
          fields: 0,
          parts: 11,
          fileSize: 5 * 1024 * 1024,
        },
      })) {
        if (part.type !== 'file') {
          fail(400, 'Campo no permitido');
        }

        const content = await part.toBuffer();
        total += content.length;
        if (total > 25 * 1024 * 1024) {
          fail(400, 'Lote demasiado grande');
        }

        if (part.fieldname === 'csv') {
          if (
            csv ||
            content.length > 262144 ||
            !part.filename.toLowerCase().endsWith('.csv')
          ) {
            fail(400, 'CSV inválido');
          }
          csv = content;
        } else if (part.fieldname === 'photos') {
          if (photos.has(part.filename)) {
            fail(400, 'Nombre de foto duplicado');
          }
          photos.set(part.filename, image(part.filename, content));
        } else {
          fail(400, 'Archivo inesperado');
        }
      }

      if (!csv) {
        fail(400, 'Adjunta el CSV');
      }

      let source: string;
      try {
        source = new TextDecoder('utf-8', { fatal: true }).decode(csv);
      } catch {
        fail(400, 'El CSV debe usar UTF-8');
      }

      const rows = parseCatalogCsv(source);
      for (const row of rows) {
        if (!photos.has(row.photoName)) {
          fail(
            400,
            `Fila ${row.row}: falta fotografía ${row.photoName}`,
          );
        }
      }

      const inserted = await transaction(app.db, async (c) => {
        const zones = new Set(
          (await c.query('SELECT id FROM zones')).rows.map((x) => x.id),
        );
        const specialties = new Set(
          (await c.query('SELECT id FROM specialties')).rows.map(
            (x) => x.id,
          ),
        );

        for (const row of rows) {
          if (
            !zones.has(row.data.zoneId) ||
            !specialties.has(row.data.specialtyId)
          ) {
            fail(
              400,
              `Fila ${row.row}: zona o especialidad inexistente`,
            );
          }
        }

        for (const row of rows) {
          await insertItem(
            c,
            req.authUser.id,
            row.data,
            photos.get(row.photoName)!,
          );
        }
        return rows.length;
      });

      return reply.code(201).send({ inserted });
    },
  );
}
