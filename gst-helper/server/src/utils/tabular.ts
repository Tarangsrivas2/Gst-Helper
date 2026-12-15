import ExcelJS from "exceljs";
import { parse } from "csv-parse/sync";

export interface Sheet { name: string; rows: unknown[][] } // rows[i] = Excel row i+1
export interface ObjRow { row: number; obj: Record<string, unknown> } // row = 1-based sheet row number

function cellValue(v: unknown): unknown {
  if (v === null || v === undefined) return null;
  if (v instanceof Date) return v;
  if (typeof v === "object") {
    const o = v as Record<string, unknown>;
    if ("result" in o) return cellValue(o.result);
    if ("richText" in o && Array.isArray(o.richText)) return (o.richText as { text: string }[]).map((t) => t.text).join("");
    if ("text" in o) return String(o.text);
    if ("error" in o) return null;
  }
  return v;
}

export async function readWorkbook(buf: Buffer): Promise<Sheet[]> {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buf as unknown as ArrayBuffer);
  return wb.worksheets.map((ws) => {
    const rows: unknown[][] = [];
    ws.eachRow({ includeEmpty: true }, (row, n) => {
      const vals: unknown[] = [];
      row.eachCell({ includeEmpty: true }, (c, col) => { vals[col - 1] = cellValue(c.value); });
      rows[n - 1] = vals;
    });
    for (let i = 0; i < rows.length; i++) rows[i] ??= [];
    return { name: ws.name, rows };
  });
}

export const findSheet = (sheets: Sheet[], name: string): Sheet | undefined => sheets.find((s) => s.name === name);

/** Rows below the header row at headerIdx (0-based) as objects keyed by trimmed header. Fully empty rows are skipped. */
export function toObjects(sheet: Sheet, headerIdx = 0): ObjRow[] {
  const header = (sheet.rows[headerIdx] ?? []).map((h) => (h === null || h === undefined ? "" : String(h).trim()));
  const out: ObjRow[] = [];
  for (let i = headerIdx + 1; i < sheet.rows.length; i++) {
    const r = sheet.rows[i] ?? [];
    if (r.every((c) => c === null || c === undefined || String(c).trim() === "")) continue;
    const obj: Record<string, unknown> = {};
    header.forEach((h, j) => { if (h) obj[h] = r[j] ?? null; });
    out.push({ row: i + 1, obj });
  }
  return out;
}

export const headerOf = (sheet: Sheet, headerIdx = 0): string[] =>
  (sheet.rows[headerIdx] ?? []).map((h) => (h === null || h === undefined ? "" : String(h).trim())).filter(Boolean);

export function readCsv(buf: Buffer, maxRows?: number): ObjRow[] {
  const recs = parse(buf, { columns: (h: string[]) => h.map((x) => x.trim()), bom: true, skip_empty_lines: true, relax_column_count: true, trim: true, ...(maxRows ? { to_line: maxRows + 1 } : {}) }) as Record<string, unknown>[];
  return recs.map((obj, i) => ({ row: i + 2, obj }));
}

/** Month of a date-like value as MMYYYY (dd-mm-yyyy assumed for slash/dash dates - Indian convention). */
export function monthKey(v: unknown): string | null {
  if (v instanceof Date) return `${String(v.getUTCMonth() + 1).padStart(2, "0")}${v.getUTCFullYear()}`;
  if (v === null || v === undefined) return null;
  const s = String(v).trim();
  let m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
  if (m) return `${m[2]}${m[1]}`;
  m = /^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/.exec(s);
  if (m && +m[2]! >= 1 && +m[2]! <= 12) return `${m[2]!.padStart(2, "0")}${m[3]}`;
  return null;
}
export function modeMonth(values: unknown[]): string | null {
  const c = new Map<string, number>();
  for (const v of values) { const k = monthKey(v); if (k) c.set(k, (c.get(k) ?? 0) + 1); }
  let best: string | null = null, n = 0;
  for (const [k, v] of c) if (v > n) { best = k; n = v; }
  return best;
}
