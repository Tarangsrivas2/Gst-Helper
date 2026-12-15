import { VALID_POS, RETIRED_POS, gstinProblem, posName, rateOk } from "../../utils/states.js";
import type { Issue } from "../../types/index.js";

type Row = Record<string, any>;
const f = (r: Row, k: string): number => Number(r[k] ?? 0) || 0;
const dec2 = (v: unknown): boolean => Math.abs(Math.round(Number(v) * 100) / 100 - Number(v)) > 1e-9;
const DOC_RE = /^[A-Za-z0-9/-]{1,16}$/;

/** Portal master-data rules (ported from the original gst_portal_rules.py) run on the FINAL JSON object. */
export function checkGstr1(payload: Row): Issue[] {
  const out: Issue[] = [];
  const err = (m: string): void => { out.push({ severity: "error", code: "PORTAL_RULE", message: m, needsReview: true }); };
  const g = gstinProblem(String(payload.gstin ?? ""), "Seller GSTIN");
  if (g) out.push({ severity: g.level, code: "GSTIN", message: g.message });
  const sellerState = String(payload.gstin ?? "").slice(0, 2);
  const posCheck = (where: string, pos: string): boolean => {
    if (RETIRED_POS[pos]) { err(`${where}: POS ${pos} is retired - must be ${RETIRED_POS[pos]}-${posName(RETIRED_POS[pos]!)}.`); return false; }
    if (!VALID_POS[pos]) { err(`${where}: POS "${pos}" is not a valid state code.`); return false; }
    return true;
  };
  (payload.b2cs ?? []).forEach((r: Row, i: number) => {
    const pos = String(r.pos), where = `B2CS row ${i + 1} (POS ${pos}-${posName(pos)})`;
    posCheck(where, pos);
    if (!rateOk(f(r, "rt"))) err(`${where}: rate ${r.rt}% is not a GST rate the portal accepts.`);
    const want = pos === sellerState ? "INTRA" : "INTER";
    if (String(r.sply_ty).toUpperCase() !== want) err(`${where}: supply type ${r.sply_ty} must be ${want}.`);
    if (want === "INTER" && (f(r, "camt") || f(r, "samt"))) err(`${where}: inter-state row carries CGST/SGST.`);
    // odd-paisa tax legitimately gives a 0.01 CGST/SGST gap; the epsilon avoids float artefacts
    if (want === "INTRA") { if (f(r, "iamt")) err(`${where}: intra-state row carries IGST.`); if (Math.abs(f(r, "camt") - f(r, "samt")) > 0.0101) err(`${where}: CGST and SGST differ by more than 1 paisa.`); }
    if (!["OE", "E"].includes(String(r.typ))) err(`${where}: type must be OE or E.`);
    for (const k of ["txval", "iamt", "camt", "samt", "csamt"]) if (dec2(r[k] ?? 0)) err(`${where}: ${k} has more than 2 decimals.`);
  });
  for (const grp of (payload.b2cl ?? []) as Row[]) {
    const pos = String(grp.pos), where = `B2CL POS ${pos}-${posName(pos)}`;
    if (posCheck(where, pos) && pos === sellerState) err(`${where}: B2CL is for INTER-state invoices only.`);
    for (const inv of grp.inv ?? []) {
      if (!DOC_RE.test(String(inv.inum ?? ""))) err(`${where}: invoice number "${inv.inum}" must be 1-16 chars of letters, digits, / or -.`);
      if (f(inv, "val") <= 100000) err(`${where} invoice ${inv.inum}: value is not above Rs 1,00,000.`);
      if (!/^\d{2}-\d{2}-\d{4}$/.test(String(inv.idt ?? ""))) err(`${where} invoice ${inv.inum}: date "${inv.idt}" must be DD-MM-YYYY.`);
      for (const it of inv.itms ?? []) if (!rateOk(f(it.itm_det ?? {}, "rt"))) err(`${where} invoice ${inv.inum}: invalid GST rate.`);
    }
  }
  return out;
}

/** Internal consistency of 3B + agreement with the GSTR-1 totals (the portal cross-checks 3.1(a) against GSTR-1). */
export function checkGstr3b(p: Row, gstr1Taxable: number, gstr1Tax: number): Issue[] {
  const out: Issue[] = [];
  const e = (m: string): void => { out.push({ severity: "error", code: "GSTR3B_CHECK", message: m, needsReview: true }); };
  const det = p.sup_details.osup_det as Row;
  const outTax = f(det, "iamt") + f(det, "camt") + f(det, "samt") + f(det, "csamt");
  if (Math.abs(f(det, "txval") - gstr1Taxable) > 0.02) e(`GSTR-3B 3.1(a) taxable ${det.txval} does not equal GSTR-1 total ${gstr1Taxable}.`);
  if (Math.abs(outTax - gstr1Tax) > 0.05) e(`GSTR-3B 3.1(a) tax ${outTax} does not equal GSTR-1 tax ${gstr1Tax}.`);
  if (f(det, "txval") < 0) out.push({ severity: "warning", code: "3B_NEGATIVE", needsReview: true, message: "GSTR-3B 3.1(a) is NEGATIVE (returns exceed sales). Portal acceptance of negative values is not verified here - confirm with your adviser." });
  const inter: Row[] = p.inter_sup?.unreg_details ?? [];
  const sellerState = String(p.gstin).slice(0, 2);
  for (const r of inter) {
    const pos = String(r.pos);
    if (RETIRED_POS[pos]) e(`GSTR-3B 3.2: POS ${pos} is retired - must be ${RETIRED_POS[pos]}.`);
    else if (!VALID_POS[pos]) e(`GSTR-3B 3.2: POS "${pos}" is not a valid state code.`);
    else if (pos === sellerState) e(`GSTR-3B 3.2: own state ${pos} cannot appear (inter-state only).`);
    if (f(r, "txval") < 0) out.push({ severity: "warning", code: "3B_NEG_STATE", needsReview: true, message: `Table 3.2 state ${pos} is negative (${r.txval}); the portal may reject negative state rows.` });
  }
  const intraNeg = f(det, "camt") + f(det, "samt") < 0;
  const interTx = inter.reduce((a, r) => a + f(r, "txval"), 0), interIg = inter.reduce((a, r) => a + f(r, "iamt"), 0);
  if (inter.length && ((!intraNeg && interTx - f(det, "txval") > 0.02) || interIg - f(det, "iamt") > 0.02)) e("Table 3.2 totals exceed Table 3.1(a) - investigate.");
  const itc = p.itc_elg as Row | undefined;
  if (itc) for (const h of ["iamt", "camt", "samt", "csamt"]) {
    const avl = (itc.itc_avl as Row[]).reduce((a, r) => a + f(r, h), 0), rev = (itc.itc_rev as Row[]).reduce((a, r) => a + f(r, h), 0);
    if (Math.abs(avl - rev - f(itc.itc_net, h)) > 0.02) e(`Table 4 net ITC (${h}) must equal available minus reversed.`);
  }
  return out;
}
