import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type { UploadedFile } from "./types";

interface Session {
  period: string; setPeriod: (p: string) => void;
  files: UploadedFile[]; setFiles: (f: UploadedFile[]) => void;
  jobId: string | null; setJobId: (id: string | null) => void;
  idemKey: string; resetSession: () => void;
}
const Ctx = createContext<Session | null>(null);
const RECENT = "gst-helper:recent-jobs";
export const recentJobs = (): { jobId: string; period: string }[] => { try { return JSON.parse(localStorage.getItem(RECENT) ?? "[]"); } catch { return []; } };
export const rememberJob = (jobId: string, period: string): void => { try { localStorage.setItem(RECENT, JSON.stringify([{ jobId, period }, ...recentJobs().filter((j) => j.jobId !== jobId)].slice(0, 10))); } catch { /* storage unavailable */ } };

export function SessionProvider({ children }: { children: ReactNode }) {
  const [period, setPeriod] = useState(""); const [files, setFiles] = useState<UploadedFile[]>([]); const [jobId, setJobId] = useState<string | null>(null);
  const [idemKey, setKey] = useState(() => crypto.randomUUID());
  const v = useMemo<Session>(() => ({ period, setPeriod, files, setFiles, jobId, setJobId, idemKey, resetSession: () => { setPeriod(""); setFiles([]); setJobId(null); setKey(crypto.randomUUID()); } }), [period, files, jobId, idemKey]);
  return <Ctx.Provider value={v}>{children}</Ctx.Provider>;
}
export function useSession(): Session { const c = useContext(Ctx); if (!c) throw new Error("SessionProvider missing"); return c; }
