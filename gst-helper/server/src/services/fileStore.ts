import { mkdir, readFile, readdir, rm, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { sha256 } from "../utils/hash.js";

export const ID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
export interface StoredFile { fileId: string; name: string; size: number; sha256: string }

/** Uploads and generated results live on disk (temp dir) with a TTL sweeper - never in Redis. */
export class FileStore {
  constructor(private dir: string, private ttlSec: number) {}
  private p = (kind: "uploads" | "results", id: string, ext: string): string => join(this.dir, kind, `${id}.${ext}`);
  async init(): Promise<void> { await mkdir(join(this.dir, "uploads"), { recursive: true }); await mkdir(join(this.dir, "results"), { recursive: true }); }
  async saveUpload(name: string, data: Buffer): Promise<StoredFile> {
    const fileId = randomUUID();
    await writeFile(this.p("uploads", fileId, "bin"), data); await writeFile(this.p("uploads", fileId, "name"), name, "utf8");
    return { fileId, name, size: data.length, sha256: sha256(data) };
  }
  async readUpload(fileId: string): Promise<{ name: string; data: Buffer } | null> {
    if (!ID_RE.test(fileId)) return null;
    try { return { name: await readFile(this.p("uploads", fileId, "name"), "utf8"), data: await readFile(this.p("uploads", fileId, "bin")) }; } catch { return null; }
  }
  async saveResult(key: string, json: string): Promise<void> { await writeFile(this.p("results", key, "json"), json, "utf8"); }
  async readResult(key: string): Promise<string | null> { if (!/^[0-9a-f]{64}$/.test(key)) return null; try { return await readFile(this.p("results", key, "json"), "utf8"); } catch { return null; } }
  async sweep(): Promise<number> {
    let n = 0; const cutoff = Date.now() - this.ttlSec * 1000;
    for (const sub of ["uploads", "results"]) for (const f of await readdir(join(this.dir, sub)).catch(() => [] as string[])) {
      const fp = join(this.dir, sub, f); const s = await stat(fp).catch(() => null);
      if (s && s.mtimeMs < cutoff) { await rm(fp, { force: true }); n++; }
    }
    return n;
  }
}
