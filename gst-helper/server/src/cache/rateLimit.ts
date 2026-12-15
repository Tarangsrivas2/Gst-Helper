import type { NextFunction, Request, Response } from "express";
import type { KV } from "./store.js";

/** Fixed-window limiter. Fails OPEN if the store throws (availability over strictness). */
export const rateLimit = (kv: KV, name: string, max: number, windowSec: number) => async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const win = Math.floor(Date.now() / (windowSec * 1000));
    const n = await kv.incr(`rl:${name}:${req.ip ?? "?"}:${win}`, windowSec + 5);
    res.setHeader("X-RateLimit-Limit", String(max)); res.setHeader("X-RateLimit-Remaining", String(Math.max(0, max - n)));
    if (n > max) { res.setHeader("Retry-After", String(windowSec)); res.status(429).json({ error: "RATE_LIMITED", message: `Too many requests - try again in ${windowSec}s.` }); return; }
  } catch { /* fail open */ }
  next();
};
