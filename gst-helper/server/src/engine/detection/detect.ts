import JSZip from "jszip";
import { sha256 } from "../../utils/hash.js";
import { findSheet, headerOf, modeMonth, readCsv, readWorkbook, toObjects, type Sheet } from "../../utils/tabular.js";
import type { DetectedFile, FileKind, InputFile } from "../../types/index.js";

export const KIND_INFO: Record<FileKind, [string, string]> = {
  amazon_mtr: ["Amazon", "MTR tax report (CSV) - transactions"],
  amazon_rtf: ["Amazon", "GST Ready-to-File report - B2C summaries"],
  flipkart_gstr: ["Flipkart", "GSTR return report - official aggregates"],
  flipkart_sales: ["Flipkart", "Sales Report - per-invoice sales/returns + cashback notes"],
  meesho_sales: ["Meesho", "GST report - TCS sales"],
  meesho_returns: ["Meesho", "GST report - TCS sales returns"],
  meesho_invoices: ["Meesho", "Supplier Tax Invoice details (recognised, not used in this MVP)"],
  gstr2b: ["GST Portal", "GSTR-2B ITC statement (JSON) - GSTR-3B Table 4"],
  portal_error_report: ["GST Portal", "Portal error report (recognised, not used in this MVP)"],
  ignored: ["-", "Ignored"],
  unknown: ["-", "Not recognised"],
};

const MONTHS: Record<string, number> = { JANUARY: 1, FEBRUARY: 2, MARCH: 3, APRIL: 4, MAY: 5, JUNE: 6, JULY: 7, AUGUST: 8, SEPTEMBER: 9, OCTOBER: 10, NOVEMBER: 11, DECEMBER: 12, JAN: 1, FEB: 2, MAR: 3, APR: 4, JUN: 6, JUL: 7, AUG: 8, SEP: 9, SEPT: 9, OCT: 10, NOV: 11, DEC: 12 };
const MAX_FILE = 200 * 1024 * 1024, MAX_ZIP_DEPTH = 3;

export function periodFromFilename(name: string): string | undefined {
  const up = name.toUpperCase();
  for (const [mn, num] of Object.entries(MONTHS)) {
    const m = new RegExp(`(?<![A-Z])${mn}[\\s_\\-]*(20\\d{2})`).exec(up);
    if (m) return `${String(num).padStart(2, "0")}${m[1]}`;
  }
  let m = /(20\d{2})-(\d{2})-\d{2}[_\- ]+(20\d{2})-(\d{2})-\d{2}/.exec(up);
  if (m && m[1] === m[3] && m[2] === m[4]) return `${m[2]}${m[1]}`;
  m = /_(\d{1,2})_(20\d{2})/.exec(up);
  if (m && +m[1]! >= 1 && +m[1]! <= 12) return `${m[1]!.padStart(2, "0")}${m[2]}`;
  return undefined;
}

function mk(name: string, kind: FileKind, data: Buffer, extra: Partial<DetectedFile> = {}): DetectedFile {
  const [platform, label] = KIND_INFO[kind];
  return { name, kind, platform, label, data, sha256: sha256(data), ...extra };
}

/** Meesho files carry financial_year + month_number. Indian FY: Apr-Dec -> first year, Jan-Mar -> second year. */
function periodFromFyMonth(rows: Record<string, unknown>[]): string | undefined {
  const months = rows.map((r) => Number(r["month_number"])).filter((n) => n >= 1 && n <= 12);
  const fy = rows.map((r) => String(r["financial_year"] ?? "")).find((s) => /20\d{2}/.test(s));
  if (!months.length || !fy) return undefined;
  const years = fy.match(/20\d{2}/g)!;
  const m = months.sort((a, b) => months.filter((x) => x === b).length - months.filter((x) => x === a).length)[0]!;
  const year = m >= 4 ? years[0]! : years[1] ?? String(+years[0]! + 1);
  return `${String(m).padStart(2, "0")}${year}`;
}

function detectCsv(name: string, data: Buffer): DetectedFile {
  let rows;
  try { rows = readCsv(data, 2000); } catch (e) { return mk(name, "unknown", data, { message: `CSV could not be read: ${(e as Error).message}` }); }
  const cols = new Set(Object.keys(rows[0]?.obj ?? {}));
  if (cols.has("Transaction Type") && cols.has("Invoice Number") && (cols.has("Seller Gstin") || cols.has("Ship To State"))) {
    const hint = modeMonth(rows.map((r) => r.obj["Invoice Date"])) ?? modeMonth(rows.map((r) => r.obj["Order Date"]));
    return mk(name, "amazon_mtr", data, { periodHint: hint ?? periodFromFilename(name) });
  }
  return mk(name, "unknown", data, { message: "CSV columns do not match any known platform report." });
}

async function detectExcel(name: string, data: Buffer): Promise<DetectedFile> {
  let sheets: Sheet[];
  try { sheets = await readWorkbook(data); } catch (e) { return mk(name, "unknown", data, { message: `Excel could not be read: ${(e as Error).message}` }); }
  const names = sheets.map((s) => s.name);
  const fnHint = periodFromFilename(name);
  if (names.includes("GSTIN") && names.includes("B2C Small")) return mk(name, "amazon_rtf", data, { periodHint: fnHint });
  if (names.includes("Section 7(A)(2) in GSTR-1") || names.includes("Section 7(B)(2) in GSTR-1")) return mk(name, "flipkart_gstr", data, { periodHint: fnHint });
  const sales = findSheet(sheets, "Sales Report");
  if (sales) {
    const h = headerOf(sales);
    if (h.includes("Buyer Invoice ID") || h.includes("Event Type")) {
      const rows = toObjects(sales).slice(0, 500);
      const hint = modeMonth(rows.map((r) => r.obj["Buyer Invoice Date"])) ?? modeMonth(rows.map((r) => r.obj["Order Date"]));
      return mk(name, "flipkart_sales", data, { periodHint: hint ?? fnHint });
    }
  }
  const inv = findSheet(sheets, "Invoice_Info");
  if (inv && headerOf(inv).includes("Invoice No.")) return mk(name, "meesho_invoices", data, { periodHint: fnHint });
  const dataSheet = sheets.find((s) => s.name !== "Help");
  if (dataSheet) {
    const h = new Set(headerOf(dataSheet));
    if (["gstin", "sub_order_num", "end_customer_state_new", "total_taxable_sale_value"].every((c) => h.has(c))) {
      const base = (name.split(" > ").pop() ?? name).replace(/\\/g, "/").split("/").pop()!.toLowerCase();
      const kind: FileKind = base.includes("return") ? "meesho_returns" : "meesho_sales";
      const hint = periodFromFyMonth(toObjects(dataSheet).slice(0, 500).map((r) => r.obj)) ?? fnHint;
      return mk(name, kind, data, { periodHint: hint, message: base.includes("tcs_sales") ? "" : `Classified as Meesho ${kind === "meesho_returns" ? "returns" : "sales"} by content, but the filename is non-standard - keep Meesho's original names so sales and returns cannot be confused.` });
    }
  }
  let msg = "Excel sheets/columns do not match any known platform report.";
  if (name.toLowerCase().replace(/[^a-z0-9]/g, "").includes("gstr2b")) msg = "Looks like the GSTR-2B Excel - this tool reads the GSTR-2B JSON instead (portal > Returns Dashboard > GSTR-2B > Download > GENERATE JSON FILE TO DOWNLOAD).";
  return mk(name, "unknown", data, { message: msg });
}

const PERIOD_RE = /^(0[1-9]|1[0-2])20\d{2}$/;
function detectJson(name: string, data: Buffer): DetectedFile {
  let root: unknown;
  try { root = JSON.parse(data.toString("utf8").replace(/^\uFEFF/, "")); } catch (e) { return mk(name, "unknown", data, { message: `JSON could not be parsed: ${(e as Error).message}` }); }
  if (!root || typeof root !== "object" || Array.isArray(root)) return mk(name, "unknown", data, { message: "JSON root is not an object - not a GST file." });
  const r = root as Record<string, unknown>;
  const inner = (r.data && typeof r.data === "object" ? r.data : r) as Record<string, unknown>;
  if ((inner.docdata && typeof inner.docdata === "object") || ("rtnprd" in inner && ("itcsumm" in inner || "docdata" in inner))) {
    const p = String(inner.rtnprd ?? "");
    return mk(name, "gstr2b", data, { periodHint: PERIOD_RE.test(p) ? p : periodFromFilename(name) });
  }
  if (r.error_report && typeof r.error_report === "object") {
    const fp = String(r.fp ?? "");
    return mk(name, "portal_error_report", data, { periodHint: PERIOD_RE.test(fp) ? fp : undefined });
  }
  if ("gstin" in r && "fp" in r && "hash" in r) return mk(name, "ignored", Buffer.alloc(0), { message: "GSTR-1 JSON generated by this tool - ignored." });
  if ("gstin" in r && "ret_period" in r) return mk(name, "ignored", Buffer.alloc(0), { message: "GSTR-3B JSON generated by this tool - ignored." });
  return mk(name, "unknown", data, { message: "JSON does not match the GSTR-2B format (expected the file from portal > GSTR-2B > Download)." });
}

async function detectOne(name: string, data: Buffer): Promise<DetectedFile> {
  const l = name.toLowerCase();
  if (l.endsWith(".pdf")) return mk(name, "ignored", Buffer.alloc(0), { message: "PDF invoice copy - not needed for filing data." });
  if (/\.(png|jpe?g|txt|docx)$/.test(l)) return mk(name, "ignored", Buffer.alloc(0), { message: "Not a report file." });
  if (/\.(xlsx|xlsm)$/.test(l)) return detectExcel(name, data);
  if (l.endsWith(".xls")) return mk(name, "unknown", data, { message: "Legacy .xls is not supported - re-save as .xlsx." });
  if (l.endsWith(".csv")) return detectCsv(name, data);
  if (l.endsWith(".json")) return detectJson(name, data);
  return mk(name, "unknown", Buffer.alloc(0), { message: "Unsupported file type." });
}

async function scan(name: string, data: Buffer, out: DetectedFile[], depth: number): Promise<void> {
  if (data.length > MAX_FILE) { out.push(mk(name, "unknown", Buffer.alloc(0), { message: `File exceeds ${MAX_FILE / 1048576} MB and was NOT scanned.` })); return; }
  if (name.toLowerCase().endsWith(".zip")) {
    if (depth >= MAX_ZIP_DEPTH) { out.push(mk(name, "unknown", Buffer.alloc(0), { message: "Zip nested too deep - NOT scanned." })); return; }
    try {
      const zip = await JSZip.loadAsync(data);
      let pdfs = 0;
      for (const entry of Object.values(zip.files)) {
        if (entry.dir) continue;
        const member = entry.name.split("/").pop()!;
        if (member.toLowerCase().endsWith(".pdf")) { pdfs++; continue; }
        await scan(`${name} > ${member}`, Buffer.from(await entry.async("nodebuffer")), out, depth + 1);
      }
      if (pdfs) out.push(mk(`${name} > (${pdfs} PDF invoice copies)`, "ignored", Buffer.alloc(0), { message: "PDF invoice copies - not needed for filing data." }));
    } catch { out.push(mk(name, "unknown", Buffer.alloc(0), { message: "File has a .zip name but is not a readable zip archive." })); }
    return;
  }
  out.push(await detectOne(name, data));
}

/** Fingerprints every file (and zip member) by CONTENT. Nothing is dropped: unknown files are returned with a message. */
export async function detectFiles(inputs: InputFile[]): Promise<DetectedFile[]> {
  const out: DetectedFile[] = [];
  for (const f of inputs) await scan(f.name, f.data, out, 0);
  return out;
}
