// Mirrors the backend API response shapes. The client never computes GST - it only displays these values.
export type Severity = "error" | "warning" | "info";
export interface Issue { severity: Severity; code: string; message: string; needsReview?: boolean; ref?: { file: string; sheet?: string; row?: number } }
export interface DetectedInfo { name: string; kind: string; platform: string; label: string; periodHint: string | null; message: string | null }
export interface UploadedFile { fileId: string; name: string; size: number; sha256: string; detected: DetectedInfo[]; group: "marketplace" | "gstr2b" }
export interface Job { jobId: string; status: "queued" | "processing" | "completed" | "failed"; period: string; filingStatus?: "ok" | "needs_review" | "blocked"; counts?: { errors: number; warnings: number; info: number; review: number }; cached?: boolean; error?: string }
export interface B2csRow { sply_ty: string; pos: string; rate: number; txval: number; iamt: number; camt: number; samt: number; csamt: number; lineCount: number; platforms: string[] }
export interface Results {
  status: "ok" | "needs_review" | "blocked"; period: string; sellerGstin: string | null; disclaimer: string; issueCount: number;
  files: { name: string; kind: string; platform: string; label: string; used: boolean; message?: string; rowsRead?: number; rowsUsed?: number; periodHint?: string }[];
  platforms: { platform: string; taxable: number; cgst: number; sgst: number; igst: number; cess: number; lineCount: number }[];
  b2cs: B2csRow[]; b2clCount: number;
  gstr1Totals: { taxable: number; igst: number; cgst: number; sgst: number; cess: number; totalTax: number } | null;
  gstr3b: { t31a: Record<string, number>; table32: { pos: string; txval: number; iamt: number }[]; itcProvided: boolean; table4: Record<string, any> | null; rcm: Record<string, number> | null } | null;
  gstr2b: { gstin: string; rtnprd: string; docCount: number; supplierCount: number } | null;
  downloads: { gstr1: boolean; gstr3b: boolean };
}
