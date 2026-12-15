import { Decimal, ZERO, readNum } from "../../utils/money.js";
import type { Issue, SourceRef } from "../../types/index.js";
import { rateOk } from "../../utils/states.js";

/** Reads a numeric cell; unparseable text is recorded as a needs-review issue (never silently 0). */
export function numCell(v: unknown, field: string, ref: SourceRef, issues: Issue[]): Decimal {
  const r = readNum(v);
  if (r.bad) issues.push({ severity: "error", code: "BAD_NUMBER", needsReview: true, ref, message: `Column "${field}" has a non-numeric value ${JSON.stringify(r.raw)}; treated as 0 - REVIEW this row.` });
  return r.value;
}
export const str = (v: unknown): string => (v === null || v === undefined ? "" : String(v).trim());

export function checkRate(rate: Decimal, ref: SourceRef, issues: Issue[]): void {
  if (!rateOk(rate.toNumber())) issues.push({ severity: "error", code: "BAD_RATE", needsReview: true, ref, message: `GST rate ${rate.toString()}% is not a rate the portal accepts - REVIEW this row.` });
}
export const unresolvedState = (raw: unknown, ref: SourceRef, issues: Issue[], txval: Decimal): void => {
  issues.push({ severity: "error", code: "UNRESOLVED_STATE", needsReview: true, ref, message: `Cannot resolve place of supply from state ${JSON.stringify(raw)} (taxable value ${txval.toString()}). Row EXCLUDED from totals - file it manually or fix the report.` });
};
export { ZERO };
