import { Decimal } from "decimal.js";

Decimal.set({ precision: 40, rounding: Decimal.ROUND_HALF_UP });
export { Decimal };

export const ZERO = new Decimal(0);

/** Round to 2dp, half-up (money). NOTE: the original Python used float round() (banker's-like); half-up is the standard tax convention. */
export const r2 = (d: Decimal): Decimal => d.toDecimalPlaces(2, Decimal.ROUND_HALF_UP);

export interface NumRead { value: Decimal; bad: boolean; raw?: unknown }

/** Empty / null / "-" => 0 (not bad). Unparseable text => 0 with bad=true so the caller can flag the row. */
export function readNum(v: unknown): NumRead {
  if (v === null || v === undefined) return { value: ZERO, bad: false };
  if (typeof v === "number") return Number.isFinite(v) ? { value: new Decimal(String(v)), bad: false } : { value: ZERO, bad: true, raw: v };
  if (v instanceof Decimal) return { value: v, bad: false };
  const s = String(v).trim().replace(/,/g, "");
  if (s === "" || s === "-" || s.toLowerCase() === "nan") return { value: ZERO, bad: false };
  try { return { value: new Decimal(s), bad: false }; } catch { return { value: ZERO, bad: true, raw: v }; }
}

/** JSON number for a money value: 2dp, whole numbers serialize as integers (JS does this natively), no -0. */
export function jnum(d: Decimal): number {
  const n = r2(d).toNumber();
  return Object.is(n, -0) ? 0 : n;
}

export const sum = (xs: Decimal[]): Decimal => xs.reduce((a, b) => a.plus(b), ZERO);
