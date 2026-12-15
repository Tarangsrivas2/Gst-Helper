import { Decimal, r2, sum, ZERO } from "../../utils/money.js";
import { groupTax } from "../calculations/tax.js";
import type { B2clInvoice, DetectedFile, FileKind, Issue, ParseResult, Platform, TaxLine } from "../../types/index.js";

export interface Source { file: DetectedFile; result: ParseResult }
export interface B2csRow { sply_ty: "INTRA" | "INTER"; pos: string; rate: Decimal; txval: Decimal; iamt: Decimal; camt: Decimal; samt: Decimal; csamt: Decimal; lineCount: number; platforms: Platform[] }
export interface PlatformTotals { platform: Platform; taxable: Decimal; cgst: Decimal; sgst: Decimal; igst: Decimal; cess: Decimal; lineCount: number; files: string[] }
export interface Consolidated { b2cs: B2csRow[]; b2cl: B2clInvoice[]; platforms: PlatformTotals[]; issues: Issue[]; linesUsed: number }

/** Aggregated "official" report wins over the transaction-level report of the same platform (as in the original project). */
const WINNER_OF: Partial<Record<FileKind, FileKind>> = { flipkart_sales: "flipkart_gstr", amazon_mtr: "amazon_rtf" };

export function consolidate(sources: Source[], sellerGstin: string): Consolidated {
  const issues: Issue[] = [];
  const sellerPos = sellerGstin.slice(0, 2);
  const present = new Set(sources.map((s) => s.file.kind));
  const used: Source[] = [];
  for (const s of sources) {
    const winner = WINNER_OF[s.file.kind];
    if (winner && present.has(winner)) {
      issues.push({ severity: "info", code: "SOURCE_SUPERSEDED", ref: { file: s.file.name }, message: `${s.file.name}: its taxable amounts are NOT used because the ${winner.replace("_", " ")} report covers the same platform (counting both would double-count).${s.result.b2cl?.length ? " Its B2CL invoices are still used." : ""}` });
      used.push({ file: s.file, result: { ...s.result, lines: [] } });
    } else used.push(s);
  }

  // Duplicate transaction rows across files of the same kind (multiset difference; rows repeated inside one file are legitimate).
  const priorByKind = new Map<FileKind, Map<string, number>>();
  const lines: TaxLine[] = [];
  for (const s of used) {
    const prior = priorByKind.get(s.file.kind) ?? new Map<string, number>();
    const cur = new Map<string, TaxLine[]>();
    for (const l of s.result.lines) { if (l.dedupeKey) { const a = cur.get(l.dedupeKey) ?? []; a.push(l); cur.set(l.dedupeKey, a); } else lines.push(l); }
    let dups = 0;
    for (const [k, ls] of cur) {
      const p = prior.get(k) ?? 0, drop = Math.min(p, ls.length);
      dups += drop; lines.push(...ls.slice(0, ls.length - drop));
      prior.set(k, p + ls.length);
    }
    priorByKind.set(s.file.kind, prior);
    if (dups) issues.push({ severity: "warning", code: "DUPLICATE_ROWS", needsReview: true, ref: { file: s.file.name }, message: `${dups} transaction row(s) in ${s.file.name} already appear in an earlier file of the same report type and were REMOVED to avoid double counting. Confirm these were true duplicates.` });
  }

  // Consistency: reported tax heads must match intra/inter supply.
  for (const l of lines) {
    if (!l.taxReported) continue;
    if (l.pos === sellerPos && !l.iamt.isZero()) issues.push({ severity: "warning", code: "IGST_ON_INTRA", needsReview: true, ref: l.ref, message: `IGST ${l.iamt} reported on an intra-state row (POS ${l.pos}); GSTR-1 will recompute it as CGST+SGST.` });
    if (l.pos !== sellerPos && (!l.camt.isZero() || !l.samt.isZero())) issues.push({ severity: "warning", code: "CGST_ON_INTER", needsReview: true, ref: l.ref, message: `CGST/SGST reported on an inter-state row (POS ${l.pos}); GSTR-1 will recompute it as IGST.` });
  }

  // B2CS groups by (pos, rate, supply type); tax recomputed from the NET taxable value.
  const groups = new Map<string, TaxLine[]>();
  for (const l of lines) { const k = `${l.pos}|${l.rate.toString()}`; const a = groups.get(k) ?? []; a.push(l); groups.set(k, a); }
  const b2cs: B2csRow[] = [];
  const dropped: string[] = [];
  for (const [k, ls] of groups) {
    const [pos, rateS] = k.split("|") as [string, string];
    const rate = new Decimal(rateS), intra = pos === sellerPos;
    const txval = r2(sum(ls.map((l) => l.txval))), csamt = r2(sum(ls.map((l) => l.csamt)));
    if (txval.isZero() && csamt.isZero()) { dropped.push(`${pos}@${rateS}%`); continue; }
    const t = groupTax(txval, rate, intra);
    b2cs.push({ sply_ty: intra ? "INTRA" : "INTER", pos, rate, txval, ...t, csamt, lineCount: ls.length, platforms: [...new Set(ls.map((l) => l.platform))] });
    if (ls.every((l) => l.taxReported)) {
      const reported = sum(ls.map((l) => l.iamt.plus(l.camt).plus(l.samt)));
      const recomputed = t.iamt.plus(t.camt).plus(t.samt);
      const tol = Decimal.max(1, new Decimal(ls.length).times("0.01"));
      if (reported.minus(recomputed).abs().gt(tol)) issues.push({ severity: "warning", code: "TAX_MISMATCH", needsReview: true, message: `POS ${pos} @ ${rateS}%: tax reported by the marketplace(s) is ${r2(reported)} but ${r2(recomputed)} is computed from net taxable value x rate. The computed figure is used in GSTR-1; investigate the difference.` });
    }
    if (txval.lt(0)) issues.push({ severity: "warning", code: "NEGATIVE_GROUP", needsReview: true, message: `POS ${pos} @ ${rateS}%: net taxable value is NEGATIVE (${txval}) - returns exceed sales. Verify how the portal/your adviser wants this reported.` });
  }
  if (dropped.length) issues.push({ severity: "info", code: "ZERO_GROUPS_DROPPED", message: `${dropped.length} state/rate group(s) netted to exactly zero and are omitted from B2CS: ${dropped.join(", ")}.` });
  b2cs.sort((a, b) => a.pos.localeCompare(b.pos) || a.rate.comparedTo(b.rate) || a.sply_ty.localeCompare(b.sply_ty));

  const b2cl = used.flatMap((s) => s.result.b2cl ?? []);
  const seenInv = new Set<string>();
  const b2clUnique = b2cl.filter((i) => { const k = `${i.pos}|${i.inum}`; if (seenInv.has(k)) { issues.push({ severity: "warning", code: "DUPLICATE_B2CL", needsReview: true, ref: i.ref, message: `Duplicate B2CL invoice ${i.inum} removed.` }); return false; } seenInv.add(k); return true; });

  // Per-platform totals (indicative; tax recomputed per platform/state/rate group).
  const platforms: PlatformTotals[] = [];
  for (const p of ["Amazon", "Flipkart", "Meesho"] as Platform[]) {
    const pl = lines.filter((l) => l.platform === p), invs = b2clUnique.filter((i) => i.kind.startsWith("flipkart") && p === "Flipkart");
    if (!pl.length && !invs.length) continue;
    const g = new Map<string, TaxLine[]>();
    for (const l of pl) { const k = `${l.pos}|${l.rate}`; g.set(k, [...(g.get(k) ?? []), l]); }
    let taxable = ZERO, cg = ZERO, sg = ZERO, ig = ZERO, cs = ZERO;
    for (const [k, ls] of g) { const [pos, r] = k.split("|") as [string, string]; const tv = r2(sum(ls.map((l) => l.txval))); const t = groupTax(tv, new Decimal(r), pos === sellerPos); taxable = taxable.plus(tv); cg = cg.plus(t.camt); sg = sg.plus(t.samt); ig = ig.plus(t.iamt); cs = cs.plus(sum(ls.map((l) => l.csamt))); }
    for (const i of invs) { taxable = taxable.plus(i.txval); ig = ig.plus(i.iamt); }
    platforms.push({ platform: p, taxable: r2(taxable), cgst: r2(cg), sgst: r2(sg), igst: r2(ig), cess: r2(cs), lineCount: pl.length + invs.length, files: [...new Set(used.filter((s) => s.result.lines.some((l) => l.platform === p) || (s.result.b2cl?.length && p === "Flipkart")).map((s) => s.file.name))] });
  }
  return { b2cs, b2cl: b2clUnique, platforms, issues, linesUsed: lines.length };
}
