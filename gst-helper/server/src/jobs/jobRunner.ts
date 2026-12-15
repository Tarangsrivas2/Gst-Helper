import { randomUUID } from "node:crypto";
import type { KV } from "../cache/store.js";
import type { FileStore } from "../services/fileStore.js";
import { processFiling, type FilingResult } from "../services/processor.js";
import { sha256 } from "../utils/hash.js";

export const ENGINE_VERSION = "1"; // bump when calculation logic changes so cached results are never reused across versions
export type JobStatus = "queued" | "processing" | "completed" | "failed";
export interface Job {
  jobId: string; status: JobStatus; period: string; createdAt: string; updatedAt: string; inputHash: string;
  cached?: boolean; filingStatus?: FilingResult["status"]; counts?: { errors: number; warnings: number; info: number; review: number }; error?: string;
}
export interface ProcessRequest { period: string; fileIds: string[]; sellerGstin?: string; idempotencyKey?: string }

export class JobRunner {
  constructor(private kv: KV, private files: FileStore, private ttl: number) {}
  private jobKey = (id: string): string => `job:${id}`;
  async getJob(id: string): Promise<Job | null> { const s = await this.kv.get(this.jobKey(id)); return s ? (JSON.parse(s) as Job) : null; }
  private async save(j: Job): Promise<void> { j.updatedAt = new Date().toISOString(); await this.kv.set(this.jobKey(j.jobId), JSON.stringify(j), this.ttl); }

  /** Returns an existing job for the same idempotency key / identical in-flight input instead of starting duplicate work. */
  async submit(req: ProcessRequest): Promise<{ job: Job; reused: "idempotency" | "in-flight" | "cache" | null } | { missing: string[] }> {
    if (req.idempotencyKey) { const prev = await this.kv.get(`idem:${req.idempotencyKey}`); if (prev) { const j = await this.getJob(prev); if (j) return { job: j, reused: "idempotency" }; } }
    const hashes: string[] = [], missing: string[] = [];
    for (const id of req.fileIds) { const f = await this.files.readUpload(id); if (!f) missing.push(id); else hashes.push(sha256(f.data)); }
    if (missing.length) return { missing };
    // Cache key = period + sorted file content hashes + config + engine version: a different period/input can never hit a stale result.
    const inputHash = sha256(JSON.stringify({ v: ENGINE_VERSION, period: req.period, files: [...hashes].sort(), gstin: req.sellerGstin?.toUpperCase() ?? null }));
    const now = new Date().toISOString();
    const job: Job = { jobId: randomUUID(), status: "queued", period: req.period, createdAt: now, updatedAt: now, inputHash };

    if ((await this.kv.get(`result:${inputHash}`)) && (await this.files.readResult(inputHash))) {
      const r = JSON.parse((await this.files.readResult(inputHash))!) as FilingResult;
      Object.assign(job, { status: "completed", cached: true, ...this.summary(r) });
      await this.save(job); if (req.idempotencyKey) await this.kv.set(`idem:${req.idempotencyKey}`, job.jobId, this.ttl);
      return { job, reused: "cache" };
    }
    if (!(await this.kv.setNX(`lock:${inputHash}`, job.jobId, 300))) {
      const holder = await this.kv.get(`lock:${inputHash}`); const j = holder ? await this.getJob(holder) : null;
      if (j) return { job: j, reused: "in-flight" };
    }
    await this.save(job);
    if (req.idempotencyKey) await this.kv.set(`idem:${req.idempotencyKey}`, job.jobId, this.ttl);
    setImmediate(() => { void this.run(job, req); });
    return { job, reused: null };
  }

  private summary(r: FilingResult): Pick<Job, "filingStatus" | "counts"> {
    const c = (s: string): number => r.issues.filter((i) => i.severity === s).length;
    return { filingStatus: r.status, counts: { errors: c("error"), warnings: c("warning"), info: c("info"), review: r.issues.filter((i) => i.needsReview).length } };
  }

  private async run(job: Job, req: ProcessRequest): Promise<void> {
    try {
      job.status = "processing"; await this.save(job);
      const inputs = [];
      for (const id of req.fileIds) { const f = await this.files.readUpload(id); if (f) inputs.push({ name: f.name, data: f.data }); }
      const result = await processFiling({ files: inputs, period: req.period, sellerGstin: req.sellerGstin });
      await this.files.saveResult(job.inputHash, JSON.stringify(result));
      await this.kv.set(`result:${job.inputHash}`, job.jobId, this.ttl);
      Object.assign(job, { status: "completed", ...this.summary(result) });
    } catch (e) { job.status = "failed"; job.error = (e as Error).message; }
    finally { await this.save(job); await this.kv.del(`lock:${job.inputHash}`); }
  }
  async result(job: Job): Promise<FilingResult | null> { const s = await this.files.readResult(job.inputHash); return s ? (JSON.parse(s) as FilingResult) : null; }
}
