import { Decimal } from "decimal.js";
import { r2 } from "../../utils/money.js";
import type { Gstr2bSummary, Heads } from "../../types/index.js";

const zero = (): Heads => ({ txval: new Decimal(0), iamt: new Decimal(0), camt: new Decimal(0), samt: new Decimal(0), csamt: new Decimal(0) });
const MANUAL: Record<string, string> = {
  b2ba: "amended B2B invoices (B2BA)", cdnra: "amended credit/debit notes (CDNRA)", impg: "import of goods (IMPG) - Table 4(A)(1)",
  impgsez: "import of goods from SEZ (IMPGSEZ) - Table 4(A)(1)", isd: "ISD documents - Table 4(A)(4)", isda: "amended ISD documents (ISDA)",
  eco: "documents reported by e-commerce operators u/s 9(5) (ECO)",
};
const d = (v: unknown): Decimal => { try { return v === null || v === undefined || v === "" ? new Decimal(0) : new Decimal(String(v)); } catch { return new Decimal(0); } };

/** GSTR-2B JSON (portal download). ITC = B2B invoices - credit notes (+ debit notes), honouring itcavl and rev flags. */
export function parseGstr2b(data: Buffer): Gstr2bSummary {
  let root: unknown;
  try { root = JSON.parse(data.toString("utf8").replace(/^\uFEFF/, "")); } catch (e) { throw new Error(`GSTR-2B JSON could not be parsed: ${(e as Error).message}`); }
  if (!root || typeof root !== "object" || Array.isArray(root)) throw new Error("GSTR-2B JSON root is not an object.");
  const r = root as Record<string, any>;
  const dd = (r.data && typeof r.data === "object" ? r.data : r) as Record<string, any>;
  const res: Gstr2bSummary = { gstin: String(dd.gstin ?? ""), rtnprd: String(dd.rtnprd ?? dd.ret_period ?? ""), docCount: 0, supplierCount: 0, itcOth: zero(), itcIsrc: zero(), rcm: zero(), itcUnavail: zero(), warnings: [], errors: [] };
  const docdata = dd.docdata;
  if (!docdata || typeof docdata !== "object") throw new Error("GSTR-2B JSON has no 'docdata' - download the full JSON from the portal, not the summary/Excel.");
  let missingFlag = 0; const suppliers = new Set<string>();
  const add = (b: Heads, s: number, it: Record<string, unknown>): void => {
    const k = new Decimal(s);
    b.txval = b.txval.plus(d(it.txval).times(k)); b.iamt = b.iamt.plus(d(it.igst ?? it.iamt).times(k));
    b.camt = b.camt.plus(d(it.cgst ?? it.camt).times(k)); b.samt = b.samt.plus(d(it.sgst ?? it.samt).times(k)); b.csamt = b.csamt.plus(d(it.cess ?? it.csamt).times(k));
  };
  const consume = (doc: Record<string, any>, sign: number, label: string): void => {
    res.docCount++;
    const rev = String(doc.rev ?? "N").toUpperCase();
    let avl = doc.itcavl; if (avl === undefined || avl === null) { missingFlag++; avl = "Y"; }
    avl = String(avl).toUpperCase();
    const items: Record<string, unknown>[] = Array.isArray(doc.items) ? doc.items : [];
    if (!items.length) { res.errors.push(`GSTR-2B document ${label} has no line items - ITC not computed. Verify Table 4 on the portal.`); return; }
    for (const it of items) {
      if (rev === "Y") { add(res.rcm, sign, it); add(res.itcIsrc, sign, it); }
      else if (avl === "N") add(res.itcUnavail, sign, it);
      else add(res.itcOth, sign, it);
    }
  };
  for (const sup of (docdata.b2b ?? []) as Record<string, any>[]) { suppliers.add(String(sup.ctin ?? "")); for (const inv of sup.inv ?? []) consume(inv, 1, `invoice ${inv.inum ?? "?"} of ${sup.ctin ?? "?"}`); }
  for (const sup of (docdata.cdnr ?? []) as Record<string, any>[]) {
    suppliers.add(String(sup.ctin ?? ""));
    for (const nt of sup.nt ?? []) {
      const t = String(nt.typ ?? nt.ntty ?? "").toUpperCase();
      if (t === "C") consume(nt, -1, `note ${nt.ntnum ?? "?"} of ${sup.ctin ?? "?"}`);
      else if (t === "D") consume(nt, 1, `note ${nt.ntnum ?? "?"} of ${sup.ctin ?? "?"}`);
      else res.errors.push(`GSTR-2B note ${nt.ntnum ?? "?"} of ${sup.ctin ?? "?"} has unknown type "${t}" (expected C or D) - NOT included. Verify Table 4 on the portal.`);
    }
  }
  for (const [k, v] of Object.entries(docdata)) {
    if (k === "b2b" || k === "cdnr" || !v || (Array.isArray(v) && !v.length) || (typeof v === "object" && !Array.isArray(v) && !Object.keys(v as object).length)) continue;
    res.errors.push(`GSTR-2B contains ${MANUAL[k] ?? `unrecognised section "${k}"`}. This tool does not compute it - fill/verify the affected Table 4 field manually on the portal.`);
  }
  res.supplierCount = suppliers.size;
  if (missingFlag) res.warnings.push(`${missingFlag} GSTR-2B document(s) had no ITC-availability flag - treated as available. Verify Table 4 against the portal.`);
  if (res.docCount === 0) res.warnings.push("GSTR-2B has zero B2B documents - no ITC this month (check the period).");
  for (const h of ["iamt", "camt", "samt", "csamt"] as const) if (res.itcOth[h].lt(-0.005)) { res.warnings.push(`Net "All other ITC" ${h} is NEGATIVE (${r2(res.itcOth[h])}) - credit notes exceeded invoices. Verify before filing.`); break; }
  for (const b of [res.itcOth, res.itcIsrc, res.rcm, res.itcUnavail]) for (const k of Object.keys(b) as (keyof Heads)[]) b[k] = r2(b[k]);
  return res;
}
