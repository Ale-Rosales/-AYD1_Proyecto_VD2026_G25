import { dateOnly } from '../coupons/coupon.rules.js';
import { fail, object } from '../auth/auth.validation.js';

export type ReportKind = 'earnings' | 'clients' | 'incidents';

export function commissionSplit(totalCents: number) {
  if (!Number.isSafeInteger(totalCents) || totalCents < 0 || totalCents > 2147483647) {
    fail(400, 'Importe inválido');
  }
  const platformCents = Math.floor((totalCents * 15 + 50) / 100);
  return { providerCents: totalCents - platformCents, platformCents };
}

export function reportFilters(value: unknown) {
  const query = object(value ?? {});
  const from = query.from === undefined || query.from === '' ? null : dateOnly(query.from);
  const to = query.to === undefined || query.to === '' ? null : dateOnly(query.to);
  if (from && to && from > to) fail(400, 'Rango de fechas inválido');
  function integer(v: unknown, fallback: number, max: number) {
    if (v === undefined) return fallback;
    if (typeof v !== 'string' || !/^\d+$/.test(v)) fail(400, 'Paginación inválida');
    const n = Number(v);
    if (!Number.isSafeInteger(n) || n < 1 || n > max) fail(400, 'Paginación inválida');
    return n;
  }
  return { from, to, page: integer(query.page, 1, 100000), limit: integer(query.limit, 20, 100) };
}
