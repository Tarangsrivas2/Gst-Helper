import { Decimal, jnum, r2, ZERO } from "../../utils/money.js";
import type { B2csRow } from "../consolidation/consolidate.js";
import type { B2clInvoice, Gstr2bSummary, Heads } from "../../types/index.js";

const zeroHeads = (): Heads => ({ txval: ZERO, iamt: ZERO, camt: ZERO, samt: ZERO, csamt: ZERO });
export interface Table32Row { pos: string; txval: Decimal; iamt: Decimal }

/** Table 3.1(a) and 3.2 derived from the same B2CS/B2CL data as GSTR-1 so the two returns always agree. */
export function compute31aAnd32(b2cs: B2csRow[], b2cl: B2clInvoice[]): { t31a: Heads; inter: Table32Row[] } {
  const t = zeroHeads(); const inter = new Map<string, Table32Row>();
  const slot = (pos: string): Table32Row => { const s = inter.get(pos) ?? { pos, txval: ZERO, iamt: ZERO }; inter.set(pos, s); return s; };
  for (const r of b2cs) {
    t.txval = t.txval.plus(r.txval); t.iamt = t.iamt.plus(r.iamt); t.camt = t.camt.plus(r.camt); t.samt = t.samt.plus(r.samt); t.csamt = t.csamt.plus(r.csamt);
    if (r.sply_ty === "INTER") { const s = slot(r.pos); s.txval = s.txval.plus(r.txval); s.iamt = s.iamt.plus(r.iamt); }
  }
  for (const i of b2cl) { t.txval = t.txval.plus(i.txval); t.iamt = t.iamt.plus(i.iamt); t.csamt = t.csamt.plus(i.csamt); const s = slot(i.pos); s.txval = s.txval.plus(i.txval); s.iamt = s.iamt.plus(i.iamt); }
  const rows = [...inter.values()].sort((a, b) => a.pos.localeCompare(b.pos)).map((s) => ({ pos: s.pos, txval: r2(s.txval), iamt: r2(s.iamt) }));
  return { t31a: { txval: r2(t.txval), iamt: r2(t.iamt), camt: r2(t.camt), samt: r2(t.samt), csamt: r2(t.csamt) }, inter: rows };
}

const H = (h: Heads, withTx = true): Record<string, number> => ({ ...(withTx ? { txval: jnum(h.txval) } : {}), iamt: jnum(h.iamt), camt: jnum(h.camt), samt: jnum(h.samt), csamt: jnum(h.csamt) });

/** GSTR-3B offline JSON. itc_elg is OMITTED when no GSTR-2B was supplied so a portal auto-draft is never overwritten with zeros. */
export function buildGstr3b(gstin: string, period: string, t31a: Heads, inter: Table32Row[], itc: Gstr2bSummary | null): Record<string, unknown> {
  const rcm = itc?.rcm ?? zeroHeads();
  const p: Record<string, unknown> = {
    gstin, ret_period: period,
    sup_details: {
      osup_det: H(t31a), osup_zero: { txval: 0, iamt: 0, csamt: 0 }, osup_nil_exmp: { txval: 0 },
      isup_rev: H(rcm), osup_nongst: { txval: 0 },
    },
  };
  if (inter.length) p.inter_sup = { unreg_details: inter.map((r) => ({ pos: r.pos, txval: jnum(r.txval), iamt: jnum(r.iamt) })) };
  if (itc) {
    const hs = (h: Heads) => ({ iamt: jnum(h.iamt), camt: jnum(h.camt), samt: jnum(h.samt), csamt: jnum(h.csamt) });
    const net = (k: "iamt" | "camt" | "samt" | "csamt"): Decimal => r2(itc.itcIsrc[k].plus(itc.itcOth[k]));
    p.itc_elg = {
      itc_avl: [{ ty: "IMPG", iamt: 0, csamt: 0 }, { ty: "IMPS", iamt: 0, csamt: 0 }, { ty: "ISRC", ...hs(itc.itcIsrc) }, { ty: "ISD", iamt: 0, camt: 0, samt: 0, csamt: 0 }, { ty: "OTH", ...hs(itc.itcOth) }],
      itc_rev: [{ ty: "RUL", iamt: 0, camt: 0, samt: 0, csamt: 0 }, { ty: "OTH", iamt: 0, camt: 0, samt: 0, csamt: 0 }],
      itc_net: { iamt: jnum(net("iamt")), camt: jnum(net("camt")), samt: jnum(net("samt")), csamt: jnum(net("csamt")) },
      itc_inelg: [{ ty: "RUL", iamt: 0, camt: 0, samt: 0, csamt: 0 }, { ty: "OTH", ...hs(itc.itcUnavail) }],
    };
  }
  p.inward_sup = { isup_details: [{ ty: "GST", inter: 0, intra: 0 }, { ty: "NONGST", inter: 0, intra: 0 }] };
  return p;
}
