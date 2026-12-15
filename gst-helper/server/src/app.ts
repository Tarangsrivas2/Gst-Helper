import express, { type NextFunction, type Request, type Response } from "express";
import multer from "multer";
import cors from "cors";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import type { KV } from "./cache/store.js";
import { rateLimit } from "./cache/rateLimit.js";
import { FileStore } from "./services/fileStore.js";
import { JobRunner, ENGINE_VERSION } from "./jobs/jobRunner.js";
import { detectFiles } from "./engine/detection/detect.js";

export interface AppDeps { kv: KV; files: FileStore; ttlSec: number; clientDist?: string }
const processBody = z.object({
  period: z.string().regex(/^(0[1-9]|1[0-2])20\d{2}$/, "period must be MMYYYY, e.g. 062026"),
  fileIds: z.array(z.string().uuid()).min(1).max(40),
  sellerGstin: z.string().regex(/^[0-9A-Za-z]{15}$/).optional(),
});

export function createApp(d: AppDeps) {
  const app = express();
  const runner = new JobRunner(d.kv, d.files, d.ttlSec);
  const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 40 * 1024 * 1024, files: 20 } });
  app.set("trust proxy", 1);
  app.use(cors()); app.use(express.json({ limit: "100kb" }));
  const v1 = express.Router();

  v1.get("/health", async (_req, res) => {
    const probe = `health:${Date.now()}`; let redis: string = d.kv.backend;
    try { await d.kv.set(probe, "1", 5); if ((await d.kv.get(probe)) !== "1") redis = "error"; await d.kv.del(probe); } catch { redis = "error"; }
    res.json({ status: "ok", engineVersion: ENGINE_VERSION, store: redis, uptimeSec: Math.round(process.uptime()) });
  });

  v1.post("/files/upload", rateLimit(d.kv, "upload", 60, 60), upload.array("files", 20), async (req, res) => {
    const files = (req.files as Express.Multer.File[] | undefined) ?? [];
    if (!files.length) { res.status(400).json({ error: "NO_FILES", message: "Send one or more files in the 'files' form field." }); return; }
    const out = [];
    for (const f of files) {
      const name = Buffer.from(f.originalname, "latin1").toString("utf8");
      const stored = await d.files.saveUpload(name, f.buffer);
      const detected = (await detectFiles([{ name, data: f.buffer }])).map(({ name: n, kind, platform, label, periodHint, message }) => ({ name: n, kind, platform, label, periodHint: periodHint ?? null, message: message || null }));
      out.push({ ...stored, detected });
    }
    res.status(201).json({ files: out });
  });

  v1.post("/filings/process", rateLimit(d.kv, "process", 20, 60), async (req, res) => {
    const p = processBody.safeParse(req.body);
    if (!p.success) { res.status(400).json({ error: "BAD_REQUEST", issues: p.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })) }); return; }
    const idem = req.header("Idempotency-Key") ?? undefined;
    if (idem && !/^[\w-]{8,100}$/.test(idem)) { res.status(400).json({ error: "BAD_IDEMPOTENCY_KEY" }); return; }
    const r = await runner.submit({ ...p.data, idempotencyKey: idem });
    if ("missing" in r) { res.status(404).json({ error: "FILES_NOT_FOUND", message: "Some uploaded files expired or do not exist - upload them again.", fileIds: r.missing }); return; }
    res.status(r.reused === "cache" ? 200 : 202).json({ jobId: r.job.jobId, status: r.job.status, reused: r.reused });
  });

  const withJob = (h: (job: NonNullable<Awaited<ReturnType<JobRunner["getJob"]>>>, req: Request, res: Response) => Promise<void>) => async (req: Request, res: Response): Promise<void> => {
    const id = String(req.params.jobId);
    const job = /^[0-9a-f-]{36}$/.test(id) ? await runner.getJob(id) : null;
    if (!job) { res.status(404).json({ error: "JOB_NOT_FOUND", message: "Job not found or expired (results are kept for a limited time)." }); return; }
    await h(job, req, res);
  };
  v1.get("/filings/:jobId", withJob(async (job, _q, res) => { res.json(job); }));
  const completed = async (job: { status: string; jobId: string }, res: Response): Promise<boolean> => {
    if (job.status === "completed") return true;
    res.status(409).json({ error: "NOT_READY", status: job.status, message: "Processing has not completed." }); return false;
  };
  v1.get("/filings/:jobId/results", withJob(async (job, _q, res) => {
    if (!(await completed(job, res))) return;
    const r = await runner.result(job);
    if (!r) { res.status(410).json({ error: "RESULT_EXPIRED", message: "Result expired - process the files again." }); return; }
    const { gstr1Json, gstr3bJson, issues, ...rest } = r;
    res.json({ ...rest, issueCount: issues.length, downloads: { gstr1: gstr1Json !== null, gstr3b: gstr3bJson !== null } });
  }));
  v1.get("/filings/:jobId/errors", withJob(async (job, req, res) => {
    if (!(await completed(job, res))) return;
    const r = await runner.result(job);
    if (!r) { res.status(410).json({ error: "RESULT_EXPIRED" }); return; }
    const sev = typeof req.query.severity === "string" ? req.query.severity : null;
    res.json({ status: r.status, issues: sev ? r.issues.filter((i) => i.severity === sev) : r.issues });
  }));
  for (const [kind, field, prefix] of [["gstr1", "gstr1Json", "GSTR1"], ["gstr3b", "gstr3bJson", "GSTR3B"]] as const) {
    v1.get(`/filings/:jobId/download/${kind}`, withJob(async (job, _q, res) => {
      if (!(await completed(job, res))) return;
      const r = await runner.result(job);
      if (!r) { res.status(410).json({ error: "RESULT_EXPIRED" }); return; }
      const body = r[field];
      if (!body) { res.status(422).json({ error: "NOT_GENERATED", message: "No file was generated (see the errors list).", status: r.status }); return; }
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.setHeader("Content-Disposition", `attachment; filename="${prefix}_${r.sellerGstin}_${r.period}.json"`);
      res.setHeader("X-GST-Status", r.status);
      res.send(body);
    }));
  }
  app.use("/api/v1", v1);

  const dist = d.clientDist;
  if (dist && existsSync(join(dist, "index.html"))) {
    app.use(express.static(dist));
    app.get(/^\/(?!api\/).*/, (_req, res) => { res.sendFile(join(dist, "index.html")); });
  }
  app.use((err: Error & { code?: string }, _req: Request, res: Response, _next: NextFunction) => {
    if (err.code === "LIMIT_FILE_SIZE") { res.status(413).json({ error: "FILE_TOO_LARGE", message: "Each file must be under 40 MB." }); return; }
    if (err instanceof multer.MulterError) { res.status(400).json({ error: err.code, message: err.message }); return; }
    console.error("[error]", err.message); res.status(500).json({ error: "INTERNAL", message: "Unexpected server error." });
  });
  return app;
}
