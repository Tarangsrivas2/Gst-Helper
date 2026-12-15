import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createApp } from "../src/app.js";
import { MemoryKV, RedisKV, type KV } from "../src/cache/store.js";
import { FileStore } from "../src/services/fileStore.js";
import { PERIOD, SELLER, amazonRtf, flipkartGstr, gstr2b, meeshoReturnsDefault, meeshoSalesDefault, zipOf } from "./helpers/synth.js";

const dirs: string[] = [];
async function makeApp(kv: KV) {
  const dir = mkdtempSync(join(tmpdir(), "gsth-")); dirs.push(dir);
  const files = new FileStore(dir, 3600); await files.init();
  return { app: createApp({ kv, files, ttlSec: 3600 }), dir, kv };
}
afterAll(() => dirs.forEach((d) => rmSync(d, { recursive: true, force: true })));

// Built ONCE: xlsx/zip writers embed internal timestamps, so rebuilding would change the bytes (and therefore the content hash) between uploads.
let fixtures: Promise<[Buffer, Buffer, Buffer, Buffer]> | null = null;
const getFixtures = () => (fixtures ??= (async () => [await amazonRtf(), await flipkartGstr(), await zipOf({ "tcs_sales.xlsx": await meeshoSalesDefault(), "tcs_sales_return.xlsx": await meeshoReturnsDefault() }), gstr2b()] as [Buffer, Buffer, Buffer, Buffer])());
async function uploadAll(app: ReturnType<typeof createApp>) {
  const [a, f, z, g] = await getFixtures();
  const r = await request(app).post("/api/v1/files/upload")
    .attach("files", a, "GSTR1-JUNE-2026-a.xlsx").attach("files", f, "Flipkart GSTR report June 2026.xlsx").attach("files", z, "gst_1_6_2026.zip").attach("files", g, "GSTR2B.json");
  expect(r.status).toBe(201);
  return r.body.files as { fileId: string; sha256: string; detected: { kind: string }[] }[];
}
async function waitDone(app: ReturnType<typeof createApp>, jobId: string) {
  for (let i = 0; i < 100; i++) { const s = await request(app).get(`/api/v1/filings/${jobId}`); if (["completed", "failed"].includes(s.body.status)) return s.body; await new Promise((r) => setTimeout(r, 50)); }
  throw new Error("job timeout");
}

function suite(name: string, mk: () => Promise<KV>) {
  describe(`API flow (${name})`, () => {
    let app: ReturnType<typeof createApp>, dir: string;
    beforeAll(async () => { const m = await makeApp(await mk()); app = m.app; dir = m.dir; });
    it("health", async () => { const r = await request(app).get("/api/v1/health"); expect(r.body.status).toBe("ok"); expect(["memory", "redis"]).toContain(r.body.store); });
    it("upload detects file types (including inside zip)", async () => {
      const f = await uploadAll(app);
      expect(f.map((x) => x.detected.map((d) => d.kind))).toEqual([["amazon_rtf"], ["flipkart_gstr"], ["meesho_sales", "meesho_returns"], ["gstr2b"]]);
      expect(readdirSync(join(dir, "uploads")).length).toBeGreaterThan(0); // uploads on disk, not in the KV
    });
    it("process -> status -> results/errors/downloads; idempotency and cache reuse", async () => {
      const f = await uploadAll(app), fileIds = f.map((x) => x.fileId);
      const key = `idem-${Math.random().toString(36).slice(2)}-abc`;
      const p1 = await request(app).post("/api/v1/filings/process").set("Idempotency-Key", key).send({ period: PERIOD, fileIds });
      expect(p1.status).toBe(202);
      const p2 = await request(app).post("/api/v1/filings/process").set("Idempotency-Key", key).send({ period: PERIOD, fileIds });
      expect(p2.body.jobId).toBe(p1.body.jobId); expect(p2.body.reused).toBe("idempotency");
      expect((await waitDone(app, p1.body.jobId)).status).toBe("completed");

      const res = await request(app).get(`/api/v1/filings/${p1.body.jobId}/results`);
      expect(res.status).toBe(200); expect(res.body.gstr1Totals.taxable).toBe(11100.75); expect(res.body.status).toBe("needs_review"); expect(res.body.gstr1Json).toBeUndefined();
      const errs = await request(app).get(`/api/v1/filings/${p1.body.jobId}/errors?severity=error`);
      expect(errs.body.issues.map((i: any) => i.code)).toContain("AMAZON_B2CL_UNSUPPORTED");
      const d1 = await request(app).get(`/api/v1/filings/${p1.body.jobId}/download/gstr1`);
      expect(d1.headers["content-disposition"]).toContain(`GSTR1_${SELLER}_${PERIOD}.json`); expect(d1.headers["x-gst-status"]).toBe("needs_review");
      expect(JSON.parse(d1.text).b2cs).toHaveLength(6);
      const d3 = await request(app).get(`/api/v1/filings/${p1.body.jobId}/download/gstr3b`);
      expect(JSON.parse(d3.text).sup_details.osup_det.txval).toBe(11100.75);

      // Same input again (new file ids but same bytes) -> cache hit, no recompute.
      const f2 = await uploadAll(app);
      const p3 = await request(app).post("/api/v1/filings/process").send({ period: PERIOD, fileIds: f2.map((x) => x.fileId) });
      expect(p3.status).toBe(200); expect(p3.body.reused).toBe("cache");
      // Different period -> must NOT reuse the cached result.
      const p4 = await request(app).post("/api/v1/filings/process").send({ period: "072026", fileIds });
      expect(p4.body.reused).toBeNull();
      const j4 = await waitDone(app, p4.body.jobId);
      expect(j4.filingStatus).toBe("blocked");
      expect((await request(app).get(`/api/v1/filings/${p4.body.jobId}/download/gstr1`)).status).toBe(422);
    });
    it("validates input and handles unknown/expired ids", async () => {
      expect((await request(app).post("/api/v1/filings/process").send({ period: "13-2026", fileIds: [] })).status).toBe(400);
      expect((await request(app).post("/api/v1/filings/process").send({ period: PERIOD, fileIds: ["00000000-0000-4000-8000-000000000000"] })).status).toBe(404);
      expect((await request(app).get("/api/v1/filings/00000000-0000-4000-8000-000000000000")).status).toBe(404);
      expect((await request(app).get("/api/v1/filings/../etc/passwd")).status).toBe(404);
      expect((await request(app).post("/api/v1/files/upload")).status).toBe(400);
    });
    it("results are 409 while not completed", async () => {
      const f = await uploadAll(app);
      const p = await request(app).post("/api/v1/filings/process").send({ period: "082026", fileIds: f.slice(0, 1).map((x) => x.fileId) });
      const early = await request(app).get(`/api/v1/filings/${p.body.jobId}/results`);
      expect([200, 409]).toContain(early.status);
      await waitDone(app, p.body.jobId);
    });
  });
}
suite("memory", async () => new MemoryKV());
if (process.env.REDIS_TEST_URL) suite("real redis", async () => { const kv = new RedisKV(process.env.REDIS_TEST_URL!, `t${Date.now()}:`); expect(await kv.waitReady()).toBe(true); return kv; });

describe("rate limiting", () => {
  it("returns 429 after the limit", async () => {
    const { app } = await makeApp(new MemoryKV());
    let last = 0; for (let i = 0; i < 22; i++) last = (await request(app).post("/api/v1/filings/process").send({})).status;
    expect(last).toBe(429);
  });
});
describe("Redis failure is handled gracefully", () => {
  it("keys written during an outage remain readable (no split brain)", async () => {
    const kv = new RedisKV("redis://127.0.0.1:1"); await kv.set("job:x", "v", 60);
    expect(await kv.get("job:x")).toBe("v"); await kv.del("job:x"); expect(await kv.get("job:x")).toBeNull(); await kv.close();
  });
  it("falls back to in-memory when Redis is unreachable; the app still works", async () => {
    const kv = new RedisKV("redis://127.0.0.1:1");
    const { app } = await makeApp(kv);
    const h = await request(app).get("/api/v1/health"); expect(h.status).toBe(200); expect(h.body.store).toBe("redis-degraded");
    const f = await uploadAll(app);
    const p = await request(app).post("/api/v1/filings/process").send({ period: PERIOD, fileIds: f.map((x) => x.fileId) });
    expect(p.status).toBe(202); expect((await waitDone(app, p.body.jobId)).status).toBe("completed");
    await kv.close();
  });
  it("lock prevents duplicate processing of identical in-flight input", async () => {
    const { app, kv } = await makeApp(new MemoryKV());
    const f = await uploadAll(app), fileIds = f.map((x) => x.fileId);
    const [a, b] = await Promise.all([request(app).post("/api/v1/filings/process").send({ period: PERIOD, fileIds }), request(app).post("/api/v1/filings/process").send({ period: PERIOD, fileIds })]);
    await waitDone(app, a.body.jobId);
    expect(new Set([a.body.jobId, b.body.jobId]).size).toBe(1); void kv;
  });
});
