import { fail, object, positiveId } from '../auth/auth.validation.js';

const orders = {
  name: 'i.name ASC, i.id',
  rating: 'rating DESC NULLS LAST, i.name, i.id',
  price_asc: 'i.price_cents ASC,i.id',
  price_desc: 'i.price_cents DESC,i.id',
  name_desc: 'i.name DESC,i.id',
} as const;

export function catalogFilters(value:unknown) {
  const q = object(value ?? {}),
    sort = typeof q.sort === 'string' ? q.sort : 'name';

  if (!Object.hasOwn(orders, sort)) fail(400, 'Orden inválido');

  const page = Number(q.page ?? 1);
  if (!Number.isSafeInteger(page) || page < 1 || page > 100000) {
    fail(400, 'Página inválida');
  }

  const text = (v: unknown) =>
    typeof v === 'string' ? v.trim().slice(0, 120) : '';

  return {
    page,
    order: orders[sort as keyof typeof orders],
    params: [
      text(q.name),
      text(q.provider),
      q.zone ? positiveId(q.zone) : null,
      q.specialty ? positiveId(q.specialty) : null,
    ] as const,
  };
}
