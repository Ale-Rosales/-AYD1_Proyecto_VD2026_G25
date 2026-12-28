import { describe, it, expect } from 'vitest';
import {
  csvHeader,
  parseCatalogCsv,
} from '../src/modules/catalog/catalog.csv.js';

const prefix = csvHeader.join(',') + '\n';

describe('CSV import', () => {
  it('parses quoted fields and BOM', () => {
    const rows = parseCatalogCsv(
      '\ufeff' +
        prefix +
        '"Servicio, técnico",Descripción,SERVICE,1,1,60,150.00,,foto.jpg',
    );

    expect(rows[0].data.name).toBe('Servicio, técnico');
    expect(rows[0].data.priceCents).toBe(15000);
  });

  it('reports invalid row and rejects bad header', () => {
    expect(() =>
      parseCatalogCsv(
        prefix +
          'Kit,Materiales,KIT,1,1,0,85.00,-1,kit.png',
      ),
    ).toThrow('Fila de datos 2');
    expect(() =>
      parseCatalogCsv('nombre,tarifa\nA,1'),
    ).toThrow('Encabezado');
  });
});
