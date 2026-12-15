import { Decimal } from "decimal.js";
import { findSheet, readWorkbook, toObjects } from "../../utils/tabular.js";
import { normalizeState } from "../../utils/states.js";
import type { DetectedFile, Issue, ParseResult, TaxLine } from "../../types/index.js";
import { checkRate, numCell, str, unresolvedState } from "./common.js";

const DEFAULT_ECO = "29AAACF1435D1Z5"; // Flipkart ECO GSTIN fallback used by the original project
const HANDLED = new Set(["Section 7(A)(2) in GSTR-1", "Section 7(B)(2) in GSTR-1", "Section 3 in GSTR-8"]);

export async function parseFlipkartGstr(f: DetectedFile): Promise<ParseResult> {
  const sheets = await readWorkbook(f.data);
  const issues: Issue[] = [], lines: TaxLine[] = [];
  let sellerGstin: string | undefined, rowsRead = 0;
  for (const n of ["Section 7(A)(2) in GSTR-1", "Section 7(B)(2) in GSTR-1"]) {
    const sh = findSheet(sheets, n); if (!sh) continue;
    const g = str(toObjects(sh)[0]?.obj["GSTIN"]).toUpperCase();
    if (g.length === 15) { sellerGstin = g; break; }
  }
  if (!sellerGstin) issues.push({ severity: "error", code: "NO_GSTIN", message: "Seller GSTIN not found in Flipkart GSTR report.", ref: { file: f.name } });
  let eco = DEFAULT_ECO;
  const s3 = findSheet(sheets, "Section 3 in GSTR-8");
  const e = s3 ? str(toObjects(s3)[0]?.obj["GSTIN of Flipkart.Com"]).toUpperCase() : "";
  if (e.length === 15) eco = e;
  const sellerPos = sellerGstin?.slice(0, 2) ?? "";
  const zero = new Decimal(0);

  const intra = findSheet(sheets, "Section 7(A)(2) in GSTR-1");
  if (intra) for (const { row, obj } of toObjects(intra)) {
    rowsRead++;
    const ref = { file: f.name, sheet: intra.name, row };
    const txval = numCell(obj["Aggregate Taxable Value Rs."], "Aggregate Taxable Value Rs.", ref, issues);
    if (txval.isZero()) continue;
    const rate = numCell(obj["CGST %"], "CGST %", ref, issues).plus(numCell(obj["SGST/UT %"], "SGST/UT %", ref, issues));
    checkRate(rate, ref, issues);
    lines.push({ platform: "Flipkart", kind: "flipkart_gstr", ref, docType: "aggregate", pos: sellerPos, rate, txval, iamt: zero,
      camt: numCell(obj["CGST Amount Rs."], "CGST Amount Rs.", ref, issues), samt: numCell(obj["SGST /UT Amount Rs."], "SGST /UT Amount Rs.", ref, issues),
      csamt: numCell(obj["CESS Amount Rs."], "CESS Amount Rs.", ref, issues), taxReported: true, ecoGstin: eco });
  }
  const inter = findSheet(sheets, "Section 7(B)(2) in GSTR-1");
  if (inter) for (const { row, obj } of toObjects(inter)) {
    rowsRead++;
    const ref = { file: f.name, sheet: inter.name, row };
    const txval = numCell(obj["Aggregate Taxable Value Rs."], "Aggregate Taxable Value Rs.", ref, issues);
    if (txval.isZero()) continue;
    const pos = normalizeState(obj["Delivered State Code"]);
    if (!pos) { unresolvedState(obj["Delivered State Code"] ?? obj["Delivered State (PoS)"], ref, issues, txval); continue; }
    const rate = numCell(obj["IGST %"], "IGST %", ref, issues);
    checkRate(rate, ref, issues);
    lines.push({ platform: "Flipkart", kind: "flipkart_gstr", ref, docType: "aggregate", pos, rate, txval,
      iamt: numCell(obj["IGST Amount Rs."], "IGST Amount Rs.", ref, issues), camt: zero, samt: zero,
      csamt: numCell(obj["CESS Amount Rs."], "CESS Amount Rs.", ref, issues), taxReported: true, ecoGstin: eco });
  }
  for (const sh of sheets) {
    if (HANDLED.has(sh.name) || !/^Section/i.test(sh.name)) continue;
    const n = toObjects(sh).length;
    if (n) issues.push({ severity: "warning", code: "SECTION_NOT_PROCESSED", ref: { file: f.name, sheet: sh.name }, message: `Sheet "${sh.name}" has ${n} data row(s) that this MVP does not process (e.g. B2CL/HSN/document series). Verify nothing is owed in that section.` });
  }
  return { sellerGstin, ecoGstin: eco, lines, issues, rowsRead, rowsUsed: lines.length };
}
