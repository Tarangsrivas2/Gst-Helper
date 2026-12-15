import { Decimal } from "decimal.js";
import { findSheet, readWorkbook, toObjects } from "../../utils/tabular.js";
import { normalizeState } from "../../utils/states.js";
import type { B2clInvoice, DetectedFile, Issue, ParseResult, TaxLine } from "../../types/index.js";
import { checkRate, numCell, str, unresolvedState } from "./common.js";

const ECO = "29AAACF1435D1Z5", STATE_COL = "Customer's Delivery State", TV = "Taxable Value (Final Invoice Amount -Taxes)";
const INV_AMT = "Final Invoice Amount (Price after discount+Shipping Charges)";
const B2CL_THRESHOLD = new Decimal(100000);

function fmtIdt(v: unknown): string {
  if (v instanceof Date) return `${String(v.getUTCDate()).padStart(2, "0")}-${String(v.getUTCMonth() + 1).padStart(2, "0")}-${v.getUTCFullYear()}`;
  const s = str(v); let m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
  if (m) return `${m[3]}-${m[2]}-${m[1]}`;
  m = /^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/.exec(s);
  return m ? `${m[1]!.padStart(2, "0")}-${m[2]!.padStart(2, "0")}-${m[3]}` : s;
}
const startsWith = (obj: Record<string, unknown>, p: string): string | undefined => Object.keys(obj).find((k) => k.startsWith(p));

export async function parseFlipkartSales(f: DetectedFile): Promise<ParseResult> {
  const sheets = await readWorkbook(f.data);
  const issues: Issue[] = [], lines: TaxLine[] = [], b2cl: B2clInvoice[] = [];
  const sr = findSheet(sheets, "Sales Report");
  if (!sr) return { lines, issues: [{ severity: "error", code: "NO_SHEET", message: "Sales Report sheet missing.", ref: { file: f.name } }], rowsRead: 0, rowsUsed: 0 };
  const rows = toObjects(sr);
  const first = rows[0]?.obj ?? {};
  if (!(TV in first)) issues.push({ severity: "error", code: "NO_COLUMN", message: `Flipkart Sales Report: column "${TV}" not found.`, ref: { file: f.name, sheet: "Sales Report" } });
  const sgstCol = startsWith(first, "SGST Amount"), sgstRate = startsWith(first, "SGST Rate");
  if (!sgstCol || !sgstRate) issues.push({ severity: "error", code: "NO_COLUMN", message: "Flipkart Sales Report: SGST Amount/Rate columns not found.", ref: { file: f.name, sheet: "Sales Report" } });
  const gstins = new Set(rows.map((r) => str(r.obj["Seller GSTIN"]).toUpperCase()).filter(Boolean));
  if (gstins.size > 1) issues.push({ severity: "error", code: "MULTI_GSTIN", message: `Several seller GSTINs: ${[...gstins].join(", ")}`, ref: { file: f.name } });
  const sellerGstin = [...gstins][0];
  if (!sellerGstin || issues.some((i) => i.code === "NO_COLUMN")) { if (!sellerGstin) issues.push({ severity: "error", code: "NO_GSTIN", message: "Seller GSTIN not found in Flipkart Sales Report.", ref: { file: f.name } }); return { sellerGstin, lines, issues, rowsRead: rows.length, rowsUsed: 0 }; }
  const sellerPos = sellerGstin.slice(0, 2);
  const unknownEvents = new Map<string, number>();
  let b2clReturns = 0;

  for (const { row, obj } of rows) {
    const ref = { file: f.name, sheet: "Sales Report", row };
    const event = str(obj["Event Type"]);
    if (event !== "Sale" && event !== "Return") { if (event) unknownEvents.set(event, (unknownEvents.get(event) ?? 0) + 1); continue; }
    const pos = normalizeState(obj[STATE_COL]);
    const txval = numCell(obj[TV], TV, ref, issues);
    if (!pos) { unresolvedState(obj[STATE_COL], ref, issues, txval); continue; }
    const igr = numCell(obj["IGST Rate"], "IGST Rate", ref, issues);
    const rate = igr.isZero() ? numCell(obj["CGST Rate"], "CGST Rate", ref, issues).plus(numCell(obj[sgstRate!], sgstRate!, ref, issues)) : igr;
    checkRate(rate, ref, issues);
    const ig = numCell(obj["IGST Amount"], "IGST Amount", ref, issues), cg = numCell(obj["CGST Amount"], "CGST Amount", ref, issues), sg = numCell(obj[sgstCol!], sgstCol!, ref, issues);
    const invAmt = numCell(obj[INV_AMT], INV_AMT, ref, issues);
    const invId = str(obj["Buyer Invoice ID"]);
    if (event === "Return" && txval.gt(0)) issues.push({ severity: "warning", code: "RETURN_POSITIVE", needsReview: true, ref, message: "Return row has a POSITIVE taxable value; the original project treats Flipkart returns as already negative. Confirm sign in your report." });
    if (event === "Return" && pos !== sellerPos && invAmt.abs().gt(B2CL_THRESHOLD)) {
      b2clReturns++;
      issues.push({ severity: "warning", code: "B2CL_RETURN", needsReview: true, ref, message: `Return of a B2C-Large-sized invoice (order ${str(obj["Order ID"])}, ${invAmt.abs().toFixed(2)}): correct GSTR-1 treatment is a CDNUR credit note, which is NOT built here. Netted into B2CS - REVIEW WITH YOUR TAX ADVISER.` });
    }
    if (event === "Sale" && pos !== sellerPos && invAmt.gt(B2CL_THRESHOLD)) {
      b2cl.push({ pos, inum: invId, idt: fmtIdt(obj["Buyer Invoice Date"]), val: invAmt, rate, txval, iamt: ig, csamt: new Decimal(0), etin: ECO, ref, kind: "flipkart_sales" });
      issues.push({ severity: "warning", code: "B2CL_INVOICE", needsReview: true, ref, message: `Invoice ${invId} is inter-state and above Rs 1,00,000: reported in Table 5 (B2CL), not B2CS. Verify.` });
      continue;
    }
    lines.push({ platform: "Flipkart", kind: "flipkart_sales", ref, docType: event === "Sale" ? "sale" : "return", pos, rate, txval, iamt: ig, camt: cg, samt: sg, csamt: new Decimal(0), taxReported: true, ecoGstin: ECO,
      dedupeKey: [event, invId, str(obj["Order ID"]), str(obj["Order Item ID"]), str(obj["HSN Code"]), txval.toString()].join("|") });
  }
  for (const [e, n] of unknownEvents) issues.push({ severity: "warning", code: "UNHANDLED_EVENT", needsReview: true, ref: { file: f.name, sheet: "Sales Report" }, message: `${n} row(s) with Event Type "${e}" were NOT processed (only Sale/Return). Check whether they carry GST.` });

  const cb = findSheet(sheets, "Cash Back Report");
  if (cb) for (const { row, obj } of toObjects(cb)) {
    const ref = { file: f.name, sheet: "Cash Back Report", row };
    const pos = normalizeState(obj[STATE_COL]);
    const txv = numCell(obj["Taxable Value"], "Taxable Value", ref, issues);
    if (!pos) { unresolvedState(obj[STATE_COL], ref, issues, txv); continue; }
    const dt = str(obj["Document Type"]).toLowerCase();
    let sign = -1, dtype: TaxLine["docType"] = "credit_note";
    if (dt === "debit note") { sign = 1; dtype = "debit_note"; }
    else if (dt && dt !== "credit note" && dt !== "nan") { issues.push({ severity: "error", code: "UNKNOWN_DOC_TYPE", needsReview: true, ref, message: `Cash Back Document Type "${str(obj["Document Type"])}" is unknown; row EXCLUDED - REVIEW.` }); continue; }
    const cbSg = Object.keys(obj).find((k) => k.startsWith("SGST Amount")), cbSgR = Object.keys(obj).find((k) => k.startsWith("SGST Rate"));
    const igr = numCell(obj["IGST Rate"], "IGST Rate", ref, issues);
    const rate = igr.isZero() ? numCell(obj["CGST Rate"], "CGST Rate", ref, issues).plus(cbSgR ? numCell(obj[cbSgR], cbSgR, ref, issues) : 0) : igr;
    checkRate(rate, ref, issues);
    const s = new Decimal(sign);
    lines.push({ platform: "Flipkart", kind: "flipkart_sales", ref, docType: dtype, pos, rate, txval: txv.times(s),
      iamt: numCell(obj["IGST Amount"], "IGST Amount", ref, issues).times(s), camt: numCell(obj["CGST Amount"], "CGST Amount", ref, issues).times(s),
      samt: (cbSg ? numCell(obj[cbSg], cbSg, ref, issues) : new Decimal(0)).times(s), csamt: new Decimal(0), taxReported: true, ecoGstin: ECO,
      dedupeKey: ["CB", str(obj["Credit Note ID/ Debit Note ID"]), str(obj["Order ID"]), dt, txv.toString()].join("|") });
  }
  issues.push({ severity: "info", code: "HSN_NOT_BUILT", message: "GSTR-1 Table 12 (HSN) and Table 13 (documents) are not generated in this MVP.", ref: { file: f.name } });
  void b2clReturns;
  return { sellerGstin, ecoGstin: ECO, lines, issues, rowsRead: rows.length, rowsUsed: lines.length + b2cl.length, b2cl };
}
