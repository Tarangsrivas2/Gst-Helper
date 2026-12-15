import { describe, expect, it } from "vitest";
import { Decimal, jnum, r2 } from "../src/utils/money.js";
import { normalizeState, gstinChecksumOk, rateOk } from "../src/utils/states.js";
import { groupTax } from "../src/engine/calculations/tax.js";
import { compactJson } from "../src/utils/json.js";
import { SELLER } from "./helpers/synth.js";

describe("money", () => {
  it("is decimal-safe where floats are not", () => { expect(new Decimal("0.1").plus("0.2").toString()).toBe("0.3"); });
  it("rounds half-up to 2dp", () => { expect(r2(new Decimal("62.505")).toString()).toBe("62.51"); expect(r2(new Decimal("125.0125")).toString()).toBe("125.01"); expect(r2(new Decimal("-0.005")).toString()).toBe("-0.01"); });
  it("serializes whole numbers as integers and never -0", () => {
    expect(compactJson({ a: jnum(new Decimal("500.00")), b: jnum(new Decimal("-0.001")), c: jnum(new Decimal("12.5")) })).toBe('{"a":500,"b":0,"c":12.5}');
  });
  it("compact JSON preserves Unicode", () => { const s = compactJson({ n: "₹ कपड़े" }); expect(s).toBe('{"n":"₹ कपड़े"}'); expect(s).not.toContain("\\u"); });
});
describe("states / GSTIN", () => {
  it.each([["Uttar Pradesh", "09"], ["09-Uttar Pradesh", "09"], ["9", "09"], ["IN-KA", "29"], ["DAMAN & DIU", "26"], ["25-Daman & Diu", "26"], ["28-Andhra Pradesh", "37"], ["Orissa", "21"], ["Telengana", "36"], ["State of Kerala", "32"]])("%s -> %s", (i, o) => { expect(normalizeState(i)).toBe(o); });
  it("never guesses an unknown state", () => { expect(normalizeState("Atlantis")).toBeNull(); expect(normalizeState("")).toBeNull(); expect(normalizeState(null)).toBeNull(); });
  it("validates GSTIN check digit", () => { expect(gstinChecksumOk(SELLER)).toBe(true); expect(gstinChecksumOk(SELLER.slice(0, 14) + (SELLER.endsWith("A") ? "B" : "A"))).toBe(false); });
  it("accepts only portal GST rates", () => { expect(rateOk(18)).toBe(true); expect(rateOk(40)).toBe(true); expect(rateOk(14)).toBe(false); });
});
describe("groupTax", () => {
  it("intra: CGST+SGST always sum to total tax (odd paisa goes to SGST)", () => {
    const t = groupTax(new Decimal("2500.25"), new Decimal(5), true);
    expect([t.camt.toString(), t.samt.toString(), t.iamt.toString()]).toEqual(["62.51", "62.5", "0"]);
  });
  it("inter: all IGST", () => { const t = groupTax(new Decimal("3000.50"), new Decimal(18), false); expect(t.iamt.toString()).toBe("540.09"); expect(t.camt.isZero() && t.samt.isZero()).toBe(true); });
  it("negative (returns exceed sales) stays negative", () => { expect(groupTax(new Decimal(-100), new Decimal(18), false).iamt.toString()).toBe("-18"); });
});
