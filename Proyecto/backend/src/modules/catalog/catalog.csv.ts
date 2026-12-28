import { parse } from 'csv-parse/sync';
import {
  CatalogError,
  validateCatalog,
  type CatalogInput,
} from './catalog.validation.js';

export const csvHeader = [
  'nombre',
  'descripcion',
  'tipo',
  'especialidad_id',
  'zona_id',
  'duracion_minutos',
  'tarifa',
  'stock',
  'fotografia',
];

export const csvTemplate =
  csvHeader.join(',') +
  '\nInstalacion,Revision electrica,SERVICE,1,1,60,150.00,,foto.jpg\n' +
  'Kit basico,Materiales,KIT,1,1,0,85.00,20,kit.png\n';

export function parseCatalogCsv(
  input: string,
): { row: number; data: CatalogInput; photoName: string }[] {
  let rows: string[][];

  try {
    rows = parse(input, {
      bom: true,
      skip_empty_lines: true,
      trim: true,
      max_record_size: 8192,
    });
  } catch {
    throw new CatalogError(
      'CSV inválido: revisa separador, comillas y columnas',
    );
  }

  if (!rows.length || JSON.stringify(rows[0]) !== JSON.stringify(csvHeader)) {
    throw new CatalogError(
      'Encabezado CSV incorrecto; descarga la plantilla',
    );
  }
  if (rows.length < 2 || rows.length > 101) {
    throw new CatalogError('Usa de 1 a 100 filas de datos');
  }

  return rows.slice(1).map((r, i) => {
    try {
      if (
        r.length !== 9 ||
        !r[8] ||
        r[8].includes('/') ||
        r[8].includes('\\')
      ) {
        throw new CatalogError('Fotografía inválida');
      }
      return {
        row: i + 2,
        photoName: r[8],
        data: validateCatalog({
          name: r[0],
          description: r[1],
          kind: r[2],
          specialtyId: r[3],
          zoneId: r[4],
          durationMinutes: r[5],
          price: r[6],
          stock: r[7],
        }),
      };
    } catch (e) {
      throw new CatalogError(
        `Fila de datos ${i + 2}: ${
          e instanceof Error ? e.message : 'inválida'
        }`,
      );
    }
  });
}
