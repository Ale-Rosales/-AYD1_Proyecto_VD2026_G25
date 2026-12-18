import { describe, it, expect } from 'vitest';
import { cents, validateCatalog } from '../src/modules/catalog/catalog.validation.js';

const valid = {
  name: 'Reparación',
  description: 'Prueba',
  kind: 'SERVICE',
  specialtyId: '1',
  zoneId: '1',
  durationMinutes: '60',
  price: '150.25',
  stock: '',
};

describe('Catalog validation', () => {
  it('converts money without floating point rounding', () => {
    expect(cents('150.25')).toBe(15025);
    expect(cents('1.1')).toBe(110);
    expect(() => cents('1.234')).toThrow();
  });

  it('requires duration, positive price and valid references', () => {
    expect(validateCatalog(valid).durationMinutes).toBe(60);
    expect(() => validateCatalog({ ...valid, durationMinutes: '0' })).toThrow();
    expect(() => validateCatalog({ ...valid, price: '0' })).toThrow();
    expect(() => validateCatalog({ ...valid, zoneId: '' })).toThrow();
  });

  it('requires stock for kits and rejects negative stock', () => {
    expect(
      validateCatalog({
        ...valid,
        kind: 'KIT',
        durationMinutes: '0',
        stock: '0',
      }).stock,
    ).toBe(0);
    expect(
      () =>
        validateCatalog({
          ...valid,
          kind: 'KIT',
          durationMinutes: '0',
          stock: '',
        }),
    ).toThrow();
    expect(() => validateCatalog({ ...valid, stock: '-1' })).toThrow();
  });
});
