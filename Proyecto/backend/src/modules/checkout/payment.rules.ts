import { fail, field, object } from "../auth/auth.validation.js";
export type Method = "CARD" | "WALLET";
export function luhn(value: string): boolean {
  const digits = value.replace(/[ -]/g, "");
  if (!/^\d{13,19}$/.test(digits) || /^0+$/.test(digits)) return false;
  let sum = 0,
    double = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let num = Number(digits[i]);
    if (double) {
      num *= 2;
      if (num > 9) num -= 9;
    }
    sum += num;
    double = !double;
  }
  return sum % 10 === 0;
}
export function paymentMethod(value: unknown): Method {
  if (value !== "CARD" && value !== "WALLET")
    fail(400, "Método de pago inválido");
  return value;
}
export function validateCard(value: unknown, now = new Date()): void {
  const card = object(value),
    name = field(card, "name", 100),
    number = field(card, "number", 30),
    expiry = field(card, "expiry", 7),
    cvv = field(card, "cvv", 4);
  if (
    name.length < 2 ||
    !luhn(number) ||
    !/^\d{3,4}$/.test(cvv) ||
    !/^(0[1-9]|1[0-2])\/20\d{2}$/.test(expiry)
  )
    fail(400, "Datos de tarjeta simulada inválidos");
  const [month, year] = expiry.split("/").map(Number);
  if (
    year < now.getUTCFullYear() ||
    (year === now.getUTCFullYear() && month < now.getUTCMonth() + 1)
  )
    fail(400, "Tarjeta vencida");
}
export function lineAmount(unit: number, quantity: number, percent: number) {
  const gross = unit * quantity;
  if (
    !Number.isSafeInteger(gross) ||
    gross > 2147483647 ||
    gross < 1 ||
    !Number.isInteger(percent) ||
    percent < 0 ||
    percent > 100
  )
    fail(400, "Importe fuera de rango");
  const discount = Math.round((gross * percent) / 100);
  return { gross, discount, net: gross - discount };
}
export function checkBalance(balance: number, total: number) {
  if (!Number.isSafeInteger(total) || total < 0 || total > balance)
    fail(409, "Saldo simulado insuficiente");
}
