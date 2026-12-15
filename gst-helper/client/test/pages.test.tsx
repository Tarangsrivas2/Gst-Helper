import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { SessionProvider, useSession } from "../src/state";
import { api } from "../src/api";
import { Results } from "../src/pages/Results";
import { Errors } from "../src/pages/Errors";
import { Upload } from "../src/pages/Upload";
import { Tour } from "../src/components/Tour";
import type { Results as R, UploadedFile } from "../src/types";

vi.mock("../src/api", async (orig) => ({ ...(await orig<typeof import("../src/api")>()), api: { results: vi.fn(), errors: vi.fn(), upload: vi.fn(), downloadUrl: vi.fn(), health: vi.fn(), job: vi.fn(), process: vi.fn() } }));

const results: R = {
  status: "needs_review", period: "062026", sellerGstin: "09ABCDE1234F1ZY", disclaimer: "d", issueCount: 2, b2clCount: 0,
  files: [{ name: "a.xlsx", kind: "amazon_rtf", platform: "Amazon", label: "x", used: true, rowsRead: 3, rowsUsed: 3 }],
  platforms: [{ platform: "Amazon", taxable: 1234.5, cgst: 0, sgst: 0, igst: 99.1, cess: 0, lineCount: 3 }],
  b2cs: [{ sply_ty: "INTER", pos: "29", rate: 18, txval: 7777.77, iamt: 1400, camt: 0, samt: 0, csamt: 0, lineCount: 2, platforms: ["Amazon"] }],
  gstr1Totals: { taxable: 7777.77, igst: 1400, cgst: 0, sgst: 0, cess: 0, totalTax: 1400 },
  gstr3b: { t31a: { txval: 7777.77, iamt: 1400, camt: 0, samt: 0, csamt: 0 }, table32: [{ pos: "29", txval: 7777.77, iamt: 1400 }], itcProvided: false, table4: null, rcm: null },
  gstr2b: null, downloads: { gstr1: true, gstr3b: true },
};
function Seed({ jobId, period, files }: { jobId?: string; period?: string; files?: UploadedFile[] }) { const s = useSession(); if (jobId && s.jobId !== jobId) s.setJobId(jobId); if (period && s.period !== period) s.setPeriod(period); if (files && !s.files.length) s.setFiles(files); return null; }
const wrap = (ui: ReactNode, seed: Parameters<typeof Seed>[0] = {}) => render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><SessionProvider><Seed {...seed} />{ui}</SessionProvider></QueryClientProvider>);
beforeEach(() => vi.resetAllMocks());

describe("Results page", () => {
  it("shows only values returned by the backend, and the review banner", async () => {
    vi.mocked(api.results).mockResolvedValue(results);
    wrap(<Results />, { jobId: "j1" });
    expect(await screen.findByRole("status")).toHaveTextContent(/needs review/i);
    expect(screen.getAllByText(/7,777\.77/).length).toBeGreaterThan(0); expect(screen.getAllByText(/1,234\.50/).length).toBeGreaterThan(0);
    expect(screen.getByText(/auto-drafted ITC is not overwritten/i)).toBeInTheDocument();
    expect(screen.getAllByText("29 - Karnataka")).toHaveLength(2); // B2CS table + Table 3.2
  });
  it("changes when the backend changes (nothing hardcoded)", async () => {
    vi.mocked(api.results).mockResolvedValue({ ...results, gstr1Totals: { ...results.gstr1Totals!, taxable: 42.42 }, b2cs: [], gstr3b: { ...results.gstr3b!, t31a: { ...results.gstr3b!.t31a, txval: 42.42 }, table32: [] } });
    wrap(<Results />, { jobId: "j2" });
    expect((await screen.findAllByText(/42\.42/)).length).toBeGreaterThan(0); expect(screen.queryByText(/7,777\.77/)).toBeNull();
  });
  it("shows the API error", async () => {
    vi.mocked(api.results).mockRejectedValue(new Error("boom"));
    wrap(<Results />, { jobId: "j3" });
    expect(await screen.findByRole("alert")).toHaveTextContent("boom");
  });
});
describe("Errors page", () => {
  it("lists issues with source rows and filters by severity", async () => {
    vi.mocked(api.errors).mockResolvedValue({ status: "needs_review", issues: [
      { severity: "error", code: "UNRESOLVED_STATE", message: "Cannot resolve state", needsReview: true, ref: { file: "mtr.csv", row: 5 } },
      { severity: "info", code: "ZERO_SKIPPED", message: "3 zero rows skipped" }] });
    wrap(<Errors />, { jobId: "j1" });
    expect(await screen.findByText("Cannot resolve state")).toBeInTheDocument();
    expect(screen.getByText("MANUAL REVIEW")).toBeInTheDocument(); expect(screen.getByText(/mtr\.csv › row 5/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /^Info/ }));
    expect(screen.queryByText("Cannot resolve state")).toBeNull(); expect(screen.getByText("3 zero rows skipped")).toBeInTheDocument();
  });
});
describe("Upload page", () => {
  it("displays detected file types and flags a wrong period", async () => {
    const files: UploadedFile[] = [{ fileId: "1", name: "z.zip", size: 1, sha256: "x", group: "marketplace", detected: [
      { name: "z.zip > tcs_sales.xlsx", kind: "meesho_sales", platform: "Meesho", label: "GST report - TCS sales", periodHint: "052026", message: null },
      { name: "junk.csv", kind: "unknown", platform: "-", label: "", periodHint: null, message: "CSV columns do not match" }] }];
    wrap(<Upload />, { period: "062026", files });
    expect(await screen.findByText(/Meesho - GST report - TCS sales/)).toBeInTheDocument();
    expect(screen.getByText(/not 062026/)).toBeInTheDocument(); expect(screen.getByText("Not recognised")).toBeInTheDocument(); expect(screen.getByText("CSV columns do not match")).toBeInTheDocument();
  });
  it("uploads chosen files via the API", async () => {
    vi.mocked(api.upload).mockResolvedValue([{ fileId: "9", name: "a.csv", size: 1, sha256: "s", group: "marketplace", detected: [{ name: "a.csv", kind: "amazon_mtr", platform: "Amazon", label: "MTR", periodHint: "062026", message: null }] }]);
    wrap(<Upload />, { period: "062026" });
    await userEvent.upload(screen.getByLabelText("Choose Marketplace reports"), new File(["x"], "a.csv", { type: "text/csv" }));
    await waitFor(() => expect(api.upload).toHaveBeenCalled()); expect(await screen.findByText(/Amazon - MTR/)).toBeInTheDocument();
  });
});
describe("Guided tour", () => {
  it("steps through and closes", async () => {
    const onClose = vi.fn(); render(<Tour open onClose={onClose} />);
    expect(screen.getByText(/Step 1 of 6/)).toBeInTheDocument();
    for (let i = 0; i < 5; i++) await userEvent.click(screen.getByRole("button", { name: "Next" }));
    await userEvent.click(screen.getByRole("button", { name: "Finish" })); expect(onClose).toHaveBeenCalled();
  });
});
