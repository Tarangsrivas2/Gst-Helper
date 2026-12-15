import { detectFiles } from "../engine/detection/detect.js";
import { parseAmazonMtr } from "../engine/parsers/amazonMtr.js";
import { parseAmazonRtf } from "../engine/parsers/amazonRtf.js";
import { parseFlipkartGstr } from "../engine/parsers/flipkartGstr.js";
import { parseFlipkartSales } from "../engine/parsers/flipkartSales.js";
import { parseMeesho } from "../engine/parsers/meesho.js";
import { parseGstr2b } from "../engine/parsers/gstr2b.js";
import { consolidate, type Source } from "../engine/consolidation/consolidate.js";
import { buildGstr1 } from "../engine/builders/gstr1.js";
import { buildGstr3b, compute31aAnd32 } from "../engine/builders/gstr3b.js";
import { checkGstr1, checkGstr3b } from "../engine/validation/rules.js";
import { compactJson } from "../utils/json.js";
import { jnum, sum, r2 } from "../utils/money.js";
import { gstinProblem } from "../utils/states.js";
import type { DetectedFile, FileKind, InputFile, Issue, ParseResult, Gstr2bSummary } from "../types/index.js";

export type FilingStatus = "ok" | "needs_review" | "blocked";
export interface FileReport { name: string; kind: FileKind; platform: string; label: string; sha256: string; periodHint?: string; used: boolean; message?: string; rowsRead?: number; rowsUsed?: number }
export interface FilingResult {
  status: FilingStatus; period: string; sellerGstin: string | null;
  files: FileReport[]; issues: Issue[];
  platforms: { platform: string; taxable: number; cgst: number; sgst: number; igst: number; cess: number; lineCount: number; files: string[] }[];
  b2cs: { sply_ty: string; pos: string; rate: number; txval: number; iamt: number; camt: number; samt: number; csamt: number; lineCount: number; platforms: string[] }[];
  b2clCount: number;
  gstr1Totals: { taxable: number; igst: number; cgst: number; sgst: number; cess: number; totalTax: number } | null;
  gstr3b: { t31a: Record<string, number>; table32: { pos: string; txval: number; iamt: number }[]; itcProvided: boolean; table4: Record<string, unknown> | null; rcm: Record<string, number> | null } | null;
  gstr2b: { gstin: string; rtnprd: string; docCount: number; supplierCount: number } | null;
  gstr1Json: string | null; gstr3bJson: string | null;
  disclaimer: string;
}
export const DISCLAIMER = "This tool only PREPARES JSON for you to upload on the GST portal. It does not file any return. Review everything before filing; portal schema acceptance is not guaranteed.";
const PERIOD_RE = /^(0[1-9]|1[0-2])20\d{2}$/;
const SALES_KINDS: FileKind[] = ["amazon_mtr", "amazon_rtf", "flipkart_gstr", "flipkart_sales", "meesho_sales", "meesho_returns"];

async function parseOne(f: DetectedFile): Promise<ParseResult> {
  switch (f.kind) {
    case "amazon_mtr": return parseAmazonMtr(f);
    case "amazon_rtf": return parseAmazonRtf(f);
    case "flipkart_gstr": return parseFlipkartGstr(f);
    case "flipkart_sales": return parseFlipkartSales(f);
    case "meesho_sales": case "meesho_returns": return parseMeesho(f);
    default: throw new Error(`no parser for ${f.kind}`);
  }
}

export async function processFiling(input: { files: InputFile[]; period: string; sellerGstin?: string; autoAlignPeriod?: boolean }): Promise<FilingResult> {
  const issues: Issue[] = [];
  const add = (severity: Issue["severity"], code: string, message: string, file?: string, needsReview = false): void => { issues.push({ severity, code, message, ref: file ? { file } : undefined, needsReview }); };
  const empty = (status: FilingStatus, files: FileReport[], sellerGstin: string | null = null): FilingResult => ({ status, period: input.period, sellerGstin, files, issues, platforms: [], b2cs: [], b2clCount: 0, gstr1Totals: null, gstr3b: null, gstr2b: null, gstr1Json: null, gstr3bJson: null, disclaimer: DISCLAIMER });
  if (!PERIOD_RE.test(input.period)) { add("error", "BAD_PERIOD", `Filing period "${input.period}" must be MMYYYY, e.g. 062026.`); return empty("blocked", []); }
  if (!input.files.length) { add("error", "NO_FILES", "No files were supplied."); return empty("blocked", []); }

  const detected = await detectFiles(input.files);
  const reports = new Map<DetectedFile, FileReport>();
  for (const d of detected) reports.set(d, { name: d.name, kind: d.kind, platform: d.platform, label: d.label, sha256: d.sha256, periodHint: d.periodHint, used: false, message: d.message || undefined });
  const exclude = (d: DetectedFile, reason: string, sev: Issue["severity"] = "error", code = "FILE_EXCLUDED"): void => { d.excluded = true; d.excludeReason = reason; reports.get(d)!.message = reason; add(sev, code, `${d.name}: ${reason}`, d.name, sev === "error"); };

  // Never silently discard: unknown/ignored/recognised-but-unused files are all reported.
  for (const d of detected) {
    if (d.kind === "unknown") exclude(d, d.message || "Unsupported or unrecognised file - NOT used.", "warning", "UNSUPPORTED_FILE");
    else if (d.kind === "ignored") add("info", "FILE_IGNORED", `${d.name}: ${d.message}`, d.name);
    else if (d.kind === "meesho_invoices" || d.kind === "portal_error_report") exclude(d, `${d.label}. Recognised but not processed by this MVP.`, "warning", "KIND_NOT_USED");
  }
  let activePeriod = input.period;

  // Exact duplicate files (same bytes).
  const seenHash = new Map<string, string>();
  for (const d of detected) {
    if (d.excluded || d.kind === "ignored") continue;
    const first = seenHash.get(d.sha256);
    if (first) exclude(d, `identical to ${first} (same content) - skipped to prevent double counting.`, "warning", "DUPLICATE_FILE");
    else seenHash.set(d.sha256, d.name);
  }

  // If autoAlignPeriod is enabled or period is not specified/fallback, align period to detected files.
  if (input.autoAlignPeriod) {
    const activeDetected = detected.filter((d) => !d.excluded && d.kind !== "ignored" && d.periodHint);
    if (activeDetected.length > 0) {
      const hintCounts = new Map<string, number>();
      for (const d of activeDetected) hintCounts.set(d.periodHint!, (hintCounts.get(d.periodHint!) ?? 0) + 1);
      const sortedHints = [...hintCounts.entries()].sort((a, b) => b[1] - a[1]);
      const topHint = sortedHints[0]?.[0];
      if (topHint && sortedHints[0] && sortedHints[0][1] === activeDetected.length && topHint !== activePeriod) {
        add("info", "PERIOD_AUTO_ALIGNED", `Filing period automatically adjusted from ${activePeriod} to ${topHint} based on uploaded files.`);
        activePeriod = topHint;
      }
    }
  }

  // Period check.
  for (const d of detected) {
    if (d.excluded || d.kind === "ignored") continue;
    if (!d.periodHint) add("warning", "PERIOD_UNVERIFIED", `${d.name}: filing period could not be determined from the file; confirm it belongs to ${activePeriod}.`, d.name);
    else if (d.periodHint !== activePeriod) exclude(d, `belongs to period ${d.periodHint}, not ${activePeriod} - EXCLUDED.`, "error", "WRONG_PERIOD");
  }

  // Parse.
  const parsed: Source[] = [];
  for (const d of detected) {
    if (d.excluded || !SALES_KINDS.includes(d.kind)) continue;
    try {
      const r = await parseOne(d);
      issues.push(...r.issues);
      const rep = reports.get(d)!; rep.rowsRead = r.rowsRead; rep.rowsUsed = r.rowsUsed;
      parsed.push({ file: d, result: r });
    } catch (e) { exclude(d, `could not be processed: ${(e as Error).message}`, "error", "PARSE_FAILED"); }
  }

  // Seller GSTIN: must agree across files.
  const votes = new Map<string, number>();
  for (const s of parsed) if (s.result.sellerGstin) votes.set(s.result.sellerGstin, (votes.get(s.result.sellerGstin) ?? 0) + 1);
  let seller = input.sellerGstin?.toUpperCase() ?? [...votes.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  let sources = parsed;
  if (seller) {
    sources = [];
    for (const s of parsed) {
      if (s.result.sellerGstin && s.result.sellerGstin !== seller) exclude(s.file, `seller GSTIN ${s.result.sellerGstin} differs from ${seller} - EXCLUDED (never mix GSTINs in one return).`, "error", "GSTIN_MISMATCH");
      else sources.push(s);
    }
  }
  if (seller) { const g = gstinProblem(seller, "Seller GSTIN"); if (g) add(g.level, "GSTIN", g.message, undefined, g.level === "error"); }

  // GSTR-2B.
  let itc: Gstr2bSummary | null = null;
  const twoB = detected.filter((d) => d.kind === "gstr2b" && !d.excluded);
  if (twoB.length > 1) add("error", "MULTIPLE_2B", `${twoB.length} GSTR-2B files supplied; only one is allowed. Using none - remove the extra file(s).`, undefined, true);
  else if (twoB[0]) {
    try {
      const s = parseGstr2b(twoB[0].data);
      if (seller && s.gstin && s.gstin !== seller) exclude(twoB[0], `GSTR-2B is for GSTIN ${s.gstin}, not ${seller} - REJECTED.`, "error", "2B_GSTIN_MISMATCH");
      else { itc = s; reports.get(twoB[0])!.used = true; for (const m of s.warnings) add("warning", "2B_WARNING", m, twoB[0].name, true); for (const m of s.errors) add("error", "2B_UNSUPPORTED", m, twoB[0].name, true); }
    } catch (e) { exclude(twoB[0], `could not be processed: ${(e as Error).message}`, "error", "PARSE_FAILED"); }
  }
  if (!itc) add("warning", "NO_2B", "No usable GSTR-2B: GSTR-3B Table 4 (ITC) and 3.1(d) are OMITTED so the portal's auto-draft is not overwritten with zeros. Enter ITC on the portal.");

  // Cross-file completeness checks.
  const kinds = new Set(sources.map((s) => s.file.kind));
  if (kinds.has("meesho_sales") && !kinds.has("meesho_returns")) add("warning", "MEESHO_NO_RETURNS", "Meesho sales supplied without the returns report: sales are NOT reduced by returns.", undefined, true);
  if (kinds.has("meesho_returns") && !kinds.has("meesho_sales")) add("warning", "MEESHO_ONLY_RETURNS", "Meesho returns supplied without the sales report: result will be negative for Meesho.", undefined, true);
  const reports0 = () => [...reports.values()];
  const finish = (status: FilingStatus, extra: Partial<FilingResult> = {}): FilingResult => ({ ...empty(status, reports0(), seller ?? null), ...extra, period: activePeriod, issues, files: reports0() });

  if (!sources.length) { add("error", "NO_SALES_DATA", "No usable marketplace sales report was found (Amazon / Flipkart / Meesho)."); return finish("blocked"); }
  if (!seller) { add("error", "NO_GSTIN", "Seller GSTIN could not be determined."); return finish("blocked"); }

  const c = consolidate(sources, seller);
  issues.push(...c.issues);
  for (const s of sources) reports.get(s.file)!.used = true;
  const t = compute31aAnd32(c.b2cs, c.b2cl);
  const gstr1 = buildGstr1(seller, activePeriod, c.b2cs, c.b2cl);
  const gstr3b = buildGstr3b(seller, activePeriod, t.t31a, t.inter, itc);

  const totTax = sum([...c.b2cs.flatMap((r) => [r.iamt, r.camt, r.samt, r.csamt]), ...c.b2cl.flatMap((i) => [i.iamt, i.csamt])]);
  const tot = { taxable: r2(sum([...c.b2cs.map((r) => r.txval), ...c.b2cl.map((i) => i.txval)])), igst: r2(sum([...c.b2cs.map((r) => r.iamt), ...c.b2cl.map((i) => i.iamt)])), cgst: r2(sum(c.b2cs.map((r) => r.camt))), sgst: r2(sum(c.b2cs.map((r) => r.samt))), cess: r2(sum([...c.b2cs.map((r) => r.csamt), ...c.b2cl.map((i) => i.csamt)])) };
  issues.push(...checkGstr1(gstr1 as unknown as Record<string, unknown>));
  issues.push(...checkGstr3b(gstr3b, jnum(tot.taxable), jnum(totTax)));
  if (!c.b2cs.length && !c.b2cl.length) add("warning", "EMPTY_RETURN", "No B2CS/B2CL data after processing - generated JSON has no outward supplies.");

  const hasReview = issues.some((i) => i.severity === "error" || i.needsReview);
  return finish(hasReview ? "needs_review" : "ok", {
    platforms: c.platforms.map((p) => ({ platform: p.platform, taxable: jnum(p.taxable), cgst: jnum(p.cgst), sgst: jnum(p.sgst), igst: jnum(p.igst), cess: jnum(p.cess), lineCount: p.lineCount, files: p.files })),
    b2cs: c.b2cs.map((r) => ({ sply_ty: r.sply_ty, pos: r.pos, rate: r.rate.toNumber(), txval: jnum(r.txval), iamt: jnum(r.iamt), camt: jnum(r.camt), samt: jnum(r.samt), csamt: jnum(r.csamt), lineCount: r.lineCount, platforms: r.platforms })),
    b2clCount: c.b2cl.length,
    gstr1Totals: { taxable: jnum(tot.taxable), igst: jnum(tot.igst), cgst: jnum(tot.cgst), sgst: jnum(tot.sgst), cess: jnum(tot.cess), totalTax: jnum(totTax) },
    gstr3b: { t31a: { txval: jnum(t.t31a.txval), iamt: jnum(t.t31a.iamt), camt: jnum(t.t31a.camt), samt: jnum(t.t31a.samt), csamt: jnum(t.t31a.csamt) }, table32: t.inter.map((r) => ({ pos: r.pos, txval: jnum(r.txval), iamt: jnum(r.iamt) })), itcProvided: !!itc, table4: (gstr3b.itc_elg as Record<string, unknown>) ?? null, rcm: itc ? { txval: jnum(itc.rcm.txval), iamt: jnum(itc.rcm.iamt), camt: jnum(itc.rcm.camt), samt: jnum(itc.rcm.samt), csamt: jnum(itc.rcm.csamt) } : null },
    gstr2b: itc ? { gstin: itc.gstin, rtnprd: itc.rtnprd, docCount: itc.docCount, supplierCount: itc.supplierCount } : null,
    gstr1Json: compactJson(gstr1), gstr3bJson: compactJson(gstr3b),
  });
}
