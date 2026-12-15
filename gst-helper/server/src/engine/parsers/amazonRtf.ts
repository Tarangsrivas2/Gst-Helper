import { readWorkbook, findSheet, toObjects, type Sheet } from "../../utils/tabular.js";
import { sum } from "../../utils/money.js";
import { normalizeState, rateOk } from "../../utils/states.js";
import { Decimal } from "decimal.js";
import type { DetectedFile, Issue, ParseResult, TaxLine } from "../../types/index.js";
import { checkRate, numCell, str, unresolvedState } from "./common.js";

function headerIndex(sh: Sheet): number {
  for (let i = 0; i < Math.min(12, sh.rows.length); i++) {
    const v = (sh.rows[i] ?? []).map((c) => str(c));
    if (v.includes("Place Of Supply") && v.includes("Taxable Value")) return i;
  }
  return -1;
}
/** Amazon stores rate as a fraction (0.05 = 5%). Values > 1 are taken as already percent. */
const toPercent = (r: Decimal): Decimal => (r.gt(0) && r.lte(1) ? r.times(100) : r).toDecimalPlaces(3);

export async function parseAmazonRtf(f: DetectedFile): Promise<ParseResult> {
  const sheets = await readWorkbook(f.data);
  const issues: Issue[] = [], lines: TaxLine[] = [];
  let sellerGstin: string | undefined;
  const g = findSheet(sheets, "GSTIN");
  if (g) outer: for (let i = 0; i < g.rows.length; i++) for (let j = 0; j < (g.rows[i]?.length ?? 0); j++) {
    if (str(g.rows[i]![j]).toLowerCase() === "merchant gstin") { const c = str(g.rows[i + 1]?.[j]).toUpperCase(); if (c.length === 15) sellerGstin = c; break outer; }
  }
  if (!sellerGstin) issues.push({ severity: "error", code: "NO_GSTIN", message: "Merchant GSTIN not found on the 'GSTIN' sheet of the Amazon Ready-to-File report.", ref: { file: f.name, sheet: "GSTIN" } });
  const seller = sellerGstin?.slice(0, 2) ?? "";
  let rowsRead = 0, ecoGstin: string | undefined;
  const small = findSheet(sheets, "B2C Small");
  if (small) {
    const hi = headerIndex(small);
    if (hi < 0) issues.push({ severity: "error", code: "NO_HEADER", message: "B2C Small sheet: header row (Place Of Supply / Taxable Value) not found.", ref: { file: f.name, sheet: "B2C Small" } });
    else for (const { row, obj } of toObjects(small, hi)) {
      rowsRead++;
      const ref = { file: f.name, sheet: "B2C Small", row };
      const txval = numCell(obj["Taxable Value"], "Taxable Value", ref, issues);
      if (txval.isZero()) continue;
      const pos = normalizeState(obj["Place Of Supply"]);
      if (!pos) { unresolvedState(obj["Place Of Supply"], ref, issues, txval); continue; }
      const rate = toPercent(numCell(obj["Rate"], "Rate", ref, issues));
      checkRate(rate, ref, issues);
      const eco = str(obj["E-Commerce GSTIN"]).toUpperCase();
      if (eco.length === 15) ecoGstin ??= eco;
      lines.push({ platform: "Amazon", kind: "amazon_rtf", ref, docType: "aggregate", pos, rate, txval, iamt: new Decimal(0), camt: new Decimal(0), samt: new Decimal(0), csamt: numCell(obj["Cess Amount"], "Cess Amount", ref, issues), taxReported: false, ecoGstin: eco.length === 15 ? eco : undefined });
    }
  }
  void seller; void rateOk;
  const large = findSheet(sheets, "B2C Large");
  if (large) {
    const hi = headerIndex(large);
    const rows = hi >= 0 ? toObjects(large, hi) : [];
    if (rows.length) {
      const tv = sum(rows.map((r) => numCell(r.obj["Taxable Value"], "Taxable Value", { file: f.name, sheet: "B2C Large", row: r.row }, issues)));
      issues.push({ severity: "error", code: "AMAZON_B2CL_UNSUPPORTED", needsReview: true, ref: { file: f.name, sheet: "B2C Large" }, message: `B2C Large sheet has ${rows.length} row(s) (taxable ${tv.toFixed(2)}). GSTR-1 Table 5 (B2CL) is NOT supported for Amazon in this MVP: these rows are EXCLUDED from B2CS and from GSTR-3B. File them manually.` });
    }
  }
  issues.push({ severity: "info", code: "HSN_NOT_BUILT", message: "GSTR-1 Table 12 (HSN) and Table 13 (documents) are not generated in this MVP.", ref: { file: f.name } });
  return { sellerGstin, ecoGstin, lines, issues, rowsRead, rowsUsed: lines.length };
}
