import type { Decimal } from "decimal.js";

export type FileKind = "amazon_mtr" | "amazon_rtf" | "flipkart_gstr" | "flipkart_sales" | "meesho_sales" | "meesho_returns"
  | "meesho_invoices" | "gstr2b" | "portal_error_report" | "ignored" | "unknown";
export type Platform = "Amazon" | "Flipkart" | "Meesho";
export type Severity = "error" | "warning" | "info";

export interface InputFile { name: string; data: Buffer }
export interface DetectedFile {
  name: string; kind: FileKind; platform: string; label: string; data: Buffer; sha256: string;
  periodHint?: string; message?: string; excluded?: boolean; excludeReason?: string;
}
export interface SourceRef { file: string; sheet?: string; row?: number }
export interface Issue {
  severity: Severity; code: string; message: string; ref?: SourceRef; needsReview?: boolean;
}

/** One signed tax line (returns/credit notes are negative). All amounts Decimal. */
export interface TaxLine {
  platform: Platform; kind: FileKind; ref: SourceRef;
  docType: "sale" | "return" | "aggregate" | "credit_note" | "debit_note";
  pos: string; rate: Decimal; txval: Decimal;
  iamt: Decimal; camt: Decimal; samt: Decimal; csamt: Decimal;
  taxReported: boolean;     // false when the tax split was derived by us (so it is not used for reported-vs-recomputed checks)
  dedupeKey?: string;       // transaction-level sources only
  ecoGstin?: string;
}
/** Table 5 (B2CL): inter-state B2C invoice with value > Rs 1,00,000. */
export interface B2clInvoice {
  pos: string; inum: string; idt: string; val: Decimal; rate: Decimal; txval: Decimal; iamt: Decimal; csamt: Decimal;
  etin?: string; ref: SourceRef; kind: FileKind;
}
export interface ParseResult {
  sellerGstin?: string; ecoGstin?: string; lines: TaxLine[]; issues: Issue[];
  rowsRead: number; rowsUsed: number; b2cl?: B2clInvoice[];
}

export interface Gstr2bSummary {
  gstin: string; rtnprd: string; docCount: number; supplierCount: number;
  itcOth: Heads; itcIsrc: Heads; rcm: Heads; itcUnavail: Heads;
  warnings: string[]; errors: string[];
}
export interface Heads { txval: Decimal; iamt: Decimal; camt: Decimal; samt: Decimal; csamt: Decimal }
