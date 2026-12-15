import { Decimal } from "decimal.js";
import { readWorkbook, toObjects } from "../../utils/tabular.js";
import { normalizeState } from "../../utils/states.js";
import type { DetectedFile, Issue, ParseResult, TaxLine } from "../../types/index.js";
import { checkRate, numCell, str, unresolvedState } from "./common.js";

const MEESHO_ECO = "09AARCM9332R1CM"; // default used by original; overridden by eco_tcs_gstin column when present

/** Meesho tcs_sales / tcs_sales_return. Returns report values are positive in the original's logic and are SUBTRACTED. */
export async function parseMeesho(f: DetectedFile): Promise<ParseResult> {
  const isReturn = f.kind === "meesho_returns";
  const sheets = await readWorkbook(f.data);
  const sh = sheets.find((s) => s.name !== "Help");
  const issues: Issue[] = [], lines: TaxLine[] = [];
  if (!sh) return { lines, issues: [{ severity: "error", code: "NO_SHEET", message: "No data sheet found.", ref: { file: f.name } }], rowsRead: 0, rowsUsed: 0 };
  const rows = toObjects(sh);
  const gs = new Set(rows.map((r) => str(r.obj["gstin"]).toUpperCase()).filter(Boolean));
  if (gs.size > 1) issues.push({ severity: "error", code: "MULTI_GSTIN", message: `Several seller GSTINs: ${[...gs].join(", ")}`, ref: { file: f.name } });
  const sellerGstin = [...gs][0];
  if (!sellerGstin || sellerGstin.length !== 15) issues.push({ severity: "error", code: "NO_GSTIN", message: "Valid seller GSTIN not found in Meesho report.", ref: { file: f.name } });
  const eco = rows.map((r) => str(r.obj["eco_tcs_gstin"]).toUpperCase()).find((x) => x.length === 15) ?? MEESHO_ECO;
  const sign = new Decimal(isReturn ? -1 : 1);
  for (const { row, obj } of rows) {
    const ref = { file: f.name, sheet: sh.name, row };
    const txv = numCell(obj["total_taxable_sale_value"], "total_taxable_sale_value", ref, issues);
    const pos = normalizeState(obj["end_customer_state_new"]);
    if (!pos) { unresolvedState(obj["end_customer_state_new"], ref, issues, txv); continue; }
    const rate = numCell(obj["gst_rate"], "gst_rate", ref, issues);
    checkRate(rate, ref, issues);
    const tax = numCell(obj["tax_amount"], "tax_amount", ref, issues).times(sign);
    const intra = sellerGstin ? pos === sellerGstin.slice(0, 2) : false;
    // Report gives total tax only; split by place of supply (intra: CGST+SGST halves, inter: IGST). Marked as derived.
    const camt = intra ? tax.div(2).toDecimalPlaces(2) : new Decimal(0);
    lines.push({ platform: "Meesho", kind: f.kind, ref, docType: isReturn ? "return" : "sale", pos, rate, txval: txv.times(sign),
      iamt: intra ? new Decimal(0) : tax, camt, samt: intra ? tax.minus(camt) : new Decimal(0), csamt: new Decimal(0), taxReported: true, ecoGstin: eco,
      dedupeKey: [f.kind, str(obj["sub_order_num"]), pos, rate.toString(), txv.toString()].join("|") });
  }
  issues.push({ severity: "info", code: "HSN_NOT_BUILT", message: "GSTR-1 Table 12 (HSN) and Table 13 (documents) are not generated in this MVP.", ref: { file: f.name } });
  return { sellerGstin, ecoGstin: eco, lines, issues, rowsRead: rows.length, rowsUsed: lines.length };
}
