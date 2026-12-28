import bcrypt from 'bcryptjs';
import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';
export function fail(statusCode: number, message: string): never {
  throw Object.assign(new Error(message), { statusCode, code: 'FIXHUB_INPUT' });
}
export function object(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) fail(400,'Datos inválidos');
  return value as Record<string, unknown>;
}
export function field(data: Record<string, unknown>, key: string, max = 160, optional = false): string {
  const raw = data[key];
  if (optional && (raw === undefined || raw === null || raw === '')) return '';
  if (typeof raw !== 'string' || !raw.trim() || raw.trim().length > max) fail(400, `Campo inválido: ${key}`);
  return raw.trim();
}
export function email(data: Record<string, unknown>): string {
  const value = field(data,'email',254).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) fail(400,'Correo inválido');
  return value;
}
export function password(data: Record<string, unknown>): string {
  const value = data.password;
  if (typeof value !== 'string' || value.length < 10 || Buffer.byteLength(value) > 72 || !/[a-z]/i.test(value) || !/\d/.test(value)) fail(400,'Contraseña: mínimo 10 caracteres, letras y números, máximo 72 bytes');
  if (value !== data.confirmPassword || value !== data.confirmPasswordAgain) fail(400,'Las contraseñas no coinciden');
  return value;
}
export function positiveId(value: unknown): number {
  const n = Number(value);
  if (!Number.isSafeInteger(n) || n < 1 || n > 2147483647) fail(400,'Referencia inválida');
  return n;
}
export function uuid(value: unknown): string {
  if (typeof value !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)) fail(400,'Identificador inválido');
  return value;
}
export const hashPassword = (value: string) => bcrypt.hash(value,12);
export const comparePassword = (value: string, hash: string) => bcrypt.compare(value,hash);
export type Purpose = 'EMAIL' | 'ADMIN_2FA';
export const ttlSeconds = (purpose: Purpose) => purpose === 'ADMIN_2FA' ? 120 : 600;

export const makeCode = () => String(randomInt(0,1000000)).padStart(6,'0');
export function digest(id: string, purpose: Purpose, code: string, secret: string): string {
  return createHmac('sha256',secret).update(`${id}:${purpose}:${code}`).digest('hex');
}
export function validToken(input: {digest:string;expires_at:Date;used_at:Date|null;attempts:number}, expected:string, now:Date): boolean {
  if (input.used_at || input.attempts >= 5 || input.expires_at <= now) return false;
  const a=Buffer.from(input.digest,'hex'), b=Buffer.from(expected,'hex');
  return a.length === b.length && timingSafeEqual(a,b);
}
