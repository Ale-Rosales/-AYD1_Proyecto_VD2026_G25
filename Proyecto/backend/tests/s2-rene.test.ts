import { describe, expect, it } from 'vitest';
import { catalogFilters } from '../src/modules/client-market/market.rules.js';
import {
  reservationStart,
  canClientCancel,
  DAY_MS,
} from '../src/modules/sprint2/rules.js';

describe('Rene: filtros y reservas', () => {
  it('solo permite expresiones de orden predefinidas', () => {
    expect(catalogFilters({ sort: 'price_desc' }).order).toContain('DESC');
    expect(() =>
      catalogFilters({ sort: 'name;DROP TABLE users' }),
    ).toThrow();
  });

  it('respeta el límite exacto de 24 horas', () => {
    const now = Date.parse('2026-12-27T12:00:00Z');
    expect(
      reservationStart(new Date(now + DAY_MS).toISOString(), now).getTime(),
    ).toBe(now + DAY_MS);
    expect(() =>
      reservationStart(new Date(now + DAY_MS - 1).toISOString(), now),
    ).toThrow();
  });

  it('permite cancelar citas activas a 24 horas y no completadas ni tardías', () => {
    const now = Date.now();
    expect(
      canClientCancel(
        'ACTIVE',
        new Date(now + DAY_MS),
        new Date(now),
        now,
      ),
    ).toBe(true);
    expect(
      canClientCancel(
        'ACTIVE',
        new Date(now + DAY_MS - 1),
        new Date(now),
        now,
      ),
    ).toBe(false);
    expect(
      canClientCancel(
        'COMPLETED',
        new Date(now + DAY_MS),
        new Date(now),
        now,
      ),
    ).toBe(false);
  });
});
