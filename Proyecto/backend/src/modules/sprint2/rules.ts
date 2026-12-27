import { fail } from '../auth/auth.validation.js';
export const DAY_MS = 24 * 60 * 60 * 1000;
export function reservationStart(value: unknown, now = Date.now()): Date {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?(Z|[+-]\d{2}:\d{2})$/.test(value)) fail(400, 'Fecha de cita inválida');
  const calendar = value.slice(0,10);
  const midnight = new Date(calendar+'T00:00:00Z');
  if(!Number.isFinite(midnight.getTime())||midnight.toISOString().slice(0,10)!==calendar)fail(400, 'Fecha de cita inválida');
  const date = new Date(value);
  if (!Number.isFinite(date.getTime()) || date.getTime() - now < DAY_MS) fail(400, 'Reserva con al menos 24 horas de anticipación');
  return date;
}
export function canClientCancel(status: string, startsAt: Date | null, createdAt: Date, now = Date.now()): boolean {
  return status === 'ACTIVE' && (startsAt ? startsAt.getTime() - now >= DAY_MS : now - createdAt.getTime() <= DAY_MS);
}
export function money(cents: number): string { return 'Q' + (cents / 100).toFixed(2); }
export function commission(net: number) {
  const platform = Math.round(net * 15 / 100);
  return { platform, provider: net - platform };
}
