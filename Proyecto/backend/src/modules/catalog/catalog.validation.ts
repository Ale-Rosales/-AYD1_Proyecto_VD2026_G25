export class CatalogError extends Error {
  readonly statusCode = 400;
  readonly code = 'FIXHUB_INPUT';
}

function invalid(message: string): never {
  throw new CatalogError(message);
}

function text(
  v: unknown,
  key: string,
  max: number,
  optional = false,
): string {
  if (optional && (v === undefined || v === null || v === '')) return '';
  if (
    typeof v !== 'string' ||
    !v.trim() ||
    v.trim().length > max
  ) {
    invalid(`Campo inválido: ${key}`);
  }
  return v.trim();
}

function integer(
  v: unknown,
  key: string,
  min: number,
  max: number,
): number {
  if (typeof v !== 'string' && typeof v !== 'number') {
    invalid(`Campo inválido: ${key}`);
  }
  if (typeof v === 'string' && !/^\d+$/.test(v.trim())) {
    invalid(`Campo inválido: ${key}`);
  }
  const n = Number(v);
  if (!Number.isSafeInteger(n) || n < min || n > max) {
    invalid(`Campo inválido: ${key}`);
  }
  return n;
}

export function cents(v: unknown): number {
  const raw = String(v ?? '').trim();
  if (!/^\d{1,7}(\.\d{1,2})?$/.test(raw)) {
    invalid('Tarifa inválida (máximo dos decimales)');
  }
  const [a, b = ''] = raw.split('.');
  const n = Number(a) * 100 + Number(b.padEnd(2, '0'));
  if (n < 1 || n > 100000000) {
    invalid('Tarifa fuera de rango');
  }
  return n;
}

export type CatalogInput = {
  name: string;
  description: string;
  kind: 'SERVICE' | 'KIT';
  specialtyId: number;
  zoneId: number;
  durationMinutes: number;
  priceCents: number;
  stock: number | null;
};

export function validateCatalog(d: Record<string, unknown>): CatalogInput {
  const kind = d.kind;
  if (kind !== 'SERVICE' && kind !== 'KIT') {
    invalid('Tipo inválido');
  }
  const stock =
    d.stock === undefined || d.stock === null || d.stock === ''
      ? null
      : integer(d.stock, 'stock', 0, 1000000);
  if (kind === 'KIT' && stock === null) {
    invalid('El kit requiere existencias');
  }
  return {
    name: text(d.name, 'nombre', 160),
    description: text(d.description, 'descripción', 2000, true),
    kind,
    specialtyId: integer(d.specialtyId, 'especialidad', 1, 2147483647),
    zoneId: integer(d.zoneId, 'zona', 1, 2147483647),
    durationMinutes:
      kind === 'KIT'
        ? integer(d.durationMinutes, 'duración', 0, 0)
        : integer(d.durationMinutes, 'duración', 1, 1440),
    priceCents: cents(d.price),
    stock,
  };
}
