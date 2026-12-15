import { readCsv } from "../../utils/tabular.js";
import { Decimal } from "../../utils/money.js";
import { normalizeState } from "../../utils/states.js";
import type { DetectedFile, Issue, ParseResult, TaxLine } from "../../types/index.js";
import { checkRate, numCell, str, unresolvedState } from "./common.js";

const KEY_OPTIONAL = ["Order Id", "Shipment Id", "Shipment Item Id", "Credit Note No", "Sku", "Item Description"];

export function parseAmazonMtr(f: DetectedFile): ParseResult {
  const rows = readCsv(f.data);
  const issues: Issue[] = [], lines: TaxLine[] = [];
  const gstins = new Set(rows.map((r) => str(r.obj["Seller Gstin"]).toUpperCase()).filter(Boolean));
  if (gstins.size > 1) issues.push({ severity: "error", code: "MULTI_GSTIN", message: `Amazon MTR contains several seller GSTINs: ${[...gstins].join(", ")}.`, ref: { file: f.name } });
  const sellerGstin = [...gstins][0];
  let cancelSkipped = 0, otherSkipped = 0, zeroSkipped = 0;
  for (const { row, obj } of rows) {
    const ref = { file: f.name, row };
    const type = str(obj["Transaction Type"]);
    const txval = numCell(obj["Tax Exclusive Gross"], "Tax Exclusive Gross", ref, issues);
    if (type !== "Shipment" && type !== "Refund") {
      if (!txval.isZero()) issues.push({ severity: "warning", code: "UNHANDLED_TXN_TYPE", needsReview: true, ref, message: `Transaction Type "${type}" with taxable value ${txval} is not processed (only Shipment/Refund) - REVIEW.` });
      else if (type === "Cancel") cancelSkipped++; else otherSkipped++;
      continue;
    }
    if (txval.isZero()) { zeroSkipped++; continue; }
    const pos = normalizeState(obj["Ship To State"]);
    if (!pos) { unresolvedState(obj["Ship To State"], ref, issues, txval); continue; }
    const ig = numCell(obj["Igst Rate"], "Igst Rate", ref, issues), cg = numCell(obj["Cgst Rate"], "Cgst Rate", ref, issues), sg = numCell(obj["Sgst Rate"], "Sgst Rate", ref, issues);
    const rate = ig.plus(cg).plus(sg).times(100).toDecimalPlaces(2);
    checkRate(rate, ref, issues);
    if (type === "Refund" && txval.gt(0)) issues.push({ severity: "warning", code: "REFUND_POSITIVE", needsReview: true, ref, message: "Refund row has a POSITIVE taxable value; the original project treats Amazon refunds as already negative. Confirm sign in your report." });
    const key = [type, str(obj["Invoice Number"]), ...KEY_OPTIONAL.map((k) => str(obj[k])), pos, txval.toString(), str(obj["Igst Tax"]), str(obj["Cgst Tax"])].join("|");
    lines.push({
      platform: "Amazon", kind: "amazon_mtr", ref, docType: type === "Refund" ? "return" : "sale", pos, rate, txval,
      iamt: numCell(obj["Igst Tax"], "Igst Tax", ref, issues), camt: numCell(obj["Cgst Tax"], "Cgst Tax", ref, issues),
      samt: numCell(obj["Sgst Tax"], "Sgst Tax", ref, issues), csamt: numCell(obj["Compensatory Cess Tax"], "Compensatory Cess Tax", ref, issues),
      taxReported: true, dedupeKey: key,
    });
  }
  if (cancelSkipped) issues.push({ severity: "info", code: "CANCEL_SKIPPED", message: `${cancelSkipped} Cancel row(s) with zero taxable value skipped (no tax effect).`, ref: { file: f.name } });
  if (otherSkipped) issues.push({ severity: "info", code: "OTHER_ZERO_SKIPPED", message: `${otherSkipped} non-sale row(s) with zero value skipped.`, ref: { file: f.name } });
  if (zeroSkipped) issues.push({ severity: "info", code: "ZERO_SKIPPED", message: `${zeroSkipped} Shipment/Refund row(s) with zero taxable value skipped.`, ref: { file: f.name } });
  if (!sellerGstin) issues.push({ severity: "error", code: "NO_GSTIN", message: "Seller GSTIN not found in Amazon MTR.", ref: { file: f.name } });
  issues.push({ severity: "info", code: "INVOICE_SERIES_NOT_BUILT", message: "Amazon MTR invoice numbers are not used: GSTR-1 Table 13 (documents issued) is not generated in this MVP.", ref: { file: f.name } });
  return { sellerGstin, ecoGstin: undefined, lines, issues, rowsRead: rows.length, rowsUsed: lines.length };
}
export type { Decimal };
