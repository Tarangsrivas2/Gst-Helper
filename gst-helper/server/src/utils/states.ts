import { ISO_STATE_CODES, RETIRED_POS, STATE_NORMALIZED_MAP, VALID_POS, VALID_RATES } from "./stateData.js";
export { RETIRED_POS, VALID_POS, VALID_RATES };

export const posName = (code: string): string => VALID_POS[code] ?? "?";

/** State text / code -> 2-digit POS code, or null when unresolvable (caller must flag, never guess). Mirrors original normalize_state_to_code. */
export function normalizeState(raw: unknown): string | null {
  if (raw === null || raw === undefined) return null;
  let s = String(raw).trim().toUpperCase();
  if (!s || s === "NAN") return null;
  if (/^\d{1,2}(\.0)?$/.test(s)) s = s.split(".")[0]!.padStart(2, "0");
  const m = /^(\d{2})(?!\d)\W*(.*)$/.exec(s);
  if (m) {
    const code = m[1]!, rest = m[2]!;
    if (VALID_POS[code]) return code;
    const named = rest ? normalizeState(rest) : null;
    return named ?? RETIRED_POS[code] ?? null;
  }
  if (ISO_STATE_CODES[s]) return ISO_STATE_CODES[s]!;
  let norm = s.replace(/[^A-Z0-9]/g, "");
  for (const p of ["THE", "STATEOF", "UTOF", "UNIONTERRITORYOF"]) {
    if (norm.startsWith(p) && STATE_NORMALIZED_MAP[norm.slice(p.length)]) { norm = norm.slice(p.length); break; }
  }
  return STATE_NORMALIZED_MAP[norm] ?? null;
}

export const rateOk = (r: number): boolean => VALID_RATES.some((v) => Math.abs(v - r) < 1e-6);

const GSTIN_RE = /^\d{2}[A-Z0-9]{10}[1-9A-Z][A-Z0-9][0-9A-Z]$/;
const CHARS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
export function gstinChecksumOk(g: string): boolean {
  const x = g.trim().toUpperCase();
  if (!GSTIN_RE.test(x)) return false;
  let total = 0;
  for (let i = 0; i < 14; i++) { const p = CHARS.indexOf(x[i]!) * (i % 2 ? 2 : 1); total += Math.floor(p / 36) + (p % 36); }
  return CHARS[(36 - (total % 36)) % 36] === x[14];
}
/** (level,message) or null. Bad check digit is only a warning; skipped for marketplace GSTINs. */
export function gstinProblem(gstin: string, label: string, checksum = true): { level: "error" | "warning"; message: string } | null {
  const g = (gstin ?? "").trim().toUpperCase();
  if (!GSTIN_RE.test(g)) return { level: "error", message: `${label} ${JSON.stringify(gstin)} is not a valid GSTIN format.` };
  if (!VALID_POS[g.slice(0, 2)]) return { level: "error", message: `${label} ${g} starts with state code ${g.slice(0, 2)}, which the portal does not accept.` };
  if (checksum && !gstinChecksumOk(g)) return { level: "warning", message: `${label} ${g} fails the GSTIN check-digit test - verify it on the portal before filing.` };
  return null;
}
