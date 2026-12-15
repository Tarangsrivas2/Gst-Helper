import { jnum } from "../../utils/money.js";
import type { B2csRow } from "../consolidation/consolidate.js";
import type { B2clInvoice } from "../../types/index.js";

export const GSTR1_VERSION = "GST3.2.4", GSTR1_HASH = "hash"; // constants used by the original project's offline-tool JSON

export interface Gstr1Payload { gstin: string; fp: string; version: string; hash: string; b2cs?: Record<string, unknown>[]; b2cl?: Record<string, unknown>[] }

export function buildGstr1(gstin: string, period: string, b2cs: B2csRow[], b2cl: B2clInvoice[]): Gstr1Payload {
  const p: Gstr1Payload = { gstin, fp: period, version: GSTR1_VERSION, hash: GSTR1_HASH };
  if (b2cs.length) p.b2cs = b2cs.map((r) => ({
    sply_ty: r.sply_ty, pos: r.pos, typ: "OE", txval: jnum(r.txval), rt: r.rate.toNumber(),
    iamt: jnum(r.iamt), camt: jnum(r.camt), samt: jnum(r.samt), csamt: jnum(r.csamt),
  }));
  if (b2cl.length) {
    const byPos = new Map<string, B2clInvoice[]>();
    for (const i of b2cl) byPos.set(i.pos, [...(byPos.get(i.pos) ?? []), i]);
    p.b2cl = [...byPos.keys()].sort().map((pos) => ({
      pos, inv: byPos.get(pos)!.map((i) => ({
        inum: i.inum, idt: i.idt, val: jnum(i.val),
        itms: [{ num: 1, itm_det: { rt: i.rate.toNumber(), txval: jnum(i.txval), iamt: jnum(i.iamt), csamt: jnum(i.csamt) } }],
        ...(i.etin ? { etin: i.etin } : {}),
      })),
    }));
  }
  return p;
}
