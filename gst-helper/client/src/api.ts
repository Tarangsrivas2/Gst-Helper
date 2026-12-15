import axios from "axios";
import type { Issue, Job, Results, UploadedFile } from "./types";

export const API_BASE = (import.meta.env.VITE_API_BASE as string | undefined) ?? "/api/v1";
const http = axios.create({ baseURL: API_BASE, timeout: 120_000 });

export function errMsg(e: unknown): string {
  if (axios.isAxiosError(e)) return (e.response?.data as { message?: string; error?: string } | undefined)?.message ?? (e.response?.data as { error?: string } | undefined)?.error ?? e.message;
  return e instanceof Error ? e.message : String(e);
}
export const api = {
  health: async () => (await http.get<{ status: string; store: string; engineVersion: string }>("/health")).data,
  upload: async (files: File[], group: UploadedFile["group"]): Promise<UploadedFile[]> => {
    const fd = new FormData(); files.forEach((f) => fd.append("files", f));
    const r = await http.post<{ files: Omit<UploadedFile, "group">[] }>("/files/upload", fd);
    return r.data.files.map((f) => ({ ...f, group }));
  },
  process: async (period: string, fileIds: string[], idempotencyKey: string) =>
    (await http.post<{ jobId: string; status: string; reused: string | null }>("/filings/process", { period, fileIds }, { headers: { "Idempotency-Key": idempotencyKey } })).data,
  job: async (id: string) => (await http.get<Job>(`/filings/${id}`)).data,
  results: async (id: string) => (await http.get<Results>(`/filings/${id}/results`)).data,
  errors: async (id: string) => (await http.get<{ status: string; issues: Issue[] }>(`/filings/${id}/errors`)).data,
  downloadUrl: (id: string, kind: "gstr1" | "gstr3b") => `${API_BASE}/filings/${id}/download/${kind}`,
};
