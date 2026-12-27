import { fail, object } from "../auth/auth.validation.js";

export function dateOnly(value: unknown): string {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
    value.slice(0, 4) < "1900"
  ) {
    fail(400, "Fecha inválida; utiliza AAAA-MM-DD");
  }
  const parsed = new Date(value + "T00:00:00Z");
  if (
    !Number.isFinite(parsed.getTime()) ||
    parsed.toISOString().slice(0, 10) !== value
  ) {
    fail(400, "Fecha inválida");
  }
  return value;
}

export function couponInput(value: unknown) {
  const body = object(value);
  const code =
    typeof body.code === "string" ? body.code.trim().toUpperCase() : "";
  if (!/^[A-Z0-9][A-Z0-9_-]{2,23}$/.test(code)) {
    fail(400, "Código de 3 a 24 letras, números, guiones o guiones bajos");
  }
  const discountPercent = body.discountPercent;
  if (
    typeof discountPercent !== "number" ||
    !Number.isInteger(discountPercent) ||
    discountPercent < 1 ||
    discountPercent > 100
  ) {
    fail(400, "El descuento debe ser un entero entre 1 y 100");
  }
  const startsOn = dateOnly(body.startsOn);
  const endsOn = dateOnly(body.endsOn);
  if (endsOn < startsOn) fail(400, "El fin no puede ser anterior al inicio");
  return { code, discountPercent, startsOn, endsOn };
}
