import { Redis } from "ioredis";

/** Minimal KV used for job status, idempotency, locks, rate limits. Values are small strings with TTL - never uploaded reports. */
export interface KV {
  get(key: string): Promise<string | null>;
  set(key: string, value: string, ttlSec: number): Promise<void>;
  setNX(key: string, value: string, ttlSec: number): Promise<boolean>;
  del(key: string): Promise<void>;
  incr(key: string, ttlSec: number): Promise<number>;
  readonly backend: "redis" | "memory" | "redis-degraded";
  close(): Promise<void>;
}

export class MemoryKV implements KV {
  backend: KV["backend"] = "memory";
  private m = new Map<string, { v: string; exp: number }>();
  private live(k: string): { v: string; exp: number } | undefined { const e = this.m.get(k); if (e && e.exp <= Date.now()) { this.m.delete(k); return undefined; } return e; }
  async get(k: string) { return this.live(k)?.v ?? null; }
  async set(k: string, v: string, ttl: number) { this.m.set(k, { v, exp: Date.now() + ttl * 1000 }); }
  async setNX(k: string, v: string, ttl: number) { if (this.live(k)) return false; await this.set(k, v, ttl); return true; }
  async del(k: string) { this.m.delete(k); }
  async incr(k: string, ttl: number) { const e = this.live(k); const n = (e ? Number(e.v) : 0) + 1; this.m.set(k, { v: String(n), exp: e ? e.exp : Date.now() + ttl * 1000 }); return n; }
  async close() { this.m.clear(); }
}

/** Redis with graceful degradation: any Redis error falls back to an in-process map for that operation (single-instance safe), and is logged once. */
export class RedisKV implements KV {
  backend: KV["backend"] = "redis";
  private fallback = new MemoryKV();
  private warned = false;
  private r: Redis;
  constructor(url: string, private prefix = "gst:") {
    this.r = new Redis(url, { maxRetriesPerRequest: 1, enableOfflineQueue: false, lazyConnect: false, connectTimeout: 2000, retryStrategy: (n) => Math.min(n * 500, 5000) });
    this.r.on("error", () => this.degrade());
    this.r.on("ready", () => { this.backend = "redis"; this.warned = false; });
  }
  private degrade(): void { if (!this.warned) { console.warn("[redis] unavailable - using in-memory fallback until it reconnects"); this.warned = true; } this.backend = "redis-degraded"; }
  private async guard<T>(op: () => Promise<T>, fb: () => Promise<T>): Promise<T> {
    if (this.r.status !== "ready") { this.degrade(); return fb(); }
    try { return await op(); } catch { this.degrade(); return fb(); }
  }
  /** Reads also consult the fallback on a miss, so keys written during an outage stay visible after Redis reconnects. */
  get(k: string) { return this.guard(async () => (await this.r.get(this.prefix + k)) ?? (await this.fallback.get(k)), () => this.fallback.get(k)); }
  /** Resolves true once connected, false if Redis is still unreachable after ms (the app then runs on the fallback). */
  async waitReady(ms = 2500): Promise<boolean> { const end = Date.now() + ms; while (Date.now() < end) { if (this.r.status === "ready") return true; await new Promise((r) => setTimeout(r, 50)); } return this.r.status === "ready"; }
  async set(k: string, v: string, ttl: number) { await this.guard(async () => { await this.r.set(this.prefix + k, v, "EX", ttl); }, () => this.fallback.set(k, v, ttl)); }
  setNX(k: string, v: string, ttl: number) { return this.guard(async () => (await this.r.set(this.prefix + k, v, "EX", ttl, "NX")) === "OK", () => this.fallback.setNX(k, v, ttl)); }
  async del(k: string) { await this.fallback.del(k); await this.guard(async () => { await this.r.del(this.prefix + k); }, async () => undefined); }
  incr(k: string, ttl: number) { return this.guard(async () => { const key = this.prefix + k; const n = await this.r.incr(key); if (n === 1) await this.r.expire(key, ttl); return n; }, () => this.fallback.incr(k, ttl)); }
  async close() { this.r.disconnect(); }
}

export function createStore(redisUrl = process.env.REDIS_URL): KV { return redisUrl ? new RedisKV(redisUrl) : new MemoryKV(); }
