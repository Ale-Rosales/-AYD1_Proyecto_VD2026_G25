import { describe, expect, it } from "vitest";
import { couponInput } from "../src/modules/coupons/coupon.rules.js";
describe("Cupones", () => {
  const input = {
    code: "  dic-15 ",
    discountPercent: 15,
    startsOn: "2026-12-01",
    endsOn: "2026-12-31",
  };
  it("normaliza el código y valida las fechas inclusivas", () => {
    expect(couponInput(input).code).toBe("DIC-15");
    expect(couponInput({ ...input, endsOn: input.startsOn }).endsOn).toBe(
      input.startsOn,
    );
    expect(() => couponInput({ ...input, startsOn: "2026-02-30" })).toThrow();
    expect(() => couponInput({ ...input, endsOn: "2026-11-30" })).toThrow();
  });
  it("rechaza porcentajes fuera de rango y códigos inválidos", () => {
    for (const discountPercent of [0, 101, 3.5, "15"])
      expect(() => couponInput({ ...input, discountPercent })).toThrow();
    expect(() => couponInput({ ...input, code: "<script>" })).toThrow();
  });
});
