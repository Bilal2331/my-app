import { NextRequest } from "next/server";

// Lightweight in-memory rate limiter (sliding window) per IP + bucket.
// Good enough for a single instance / prototype. In production behind several
// instances, back this with Redis/Upstash so the window is shared.

interface Hit {
  stamps: number[];
}
const buckets = new Map<string, Hit>();

export interface RateLimitResult {
  ok: boolean;
  remaining: number;
  retryAfterMs: number;
}

export function rateLimit(
  key: string,
  limit: number,
  windowMs: number,
  now: number = Date.now()
): RateLimitResult {
  const hit = buckets.get(key) ?? { stamps: [] };
  hit.stamps = hit.stamps.filter((t) => now - t < windowMs);
  if (hit.stamps.length >= limit) {
    const oldest = hit.stamps[0];
    buckets.set(key, hit);
    return { ok: false, remaining: 0, retryAfterMs: windowMs - (now - oldest) };
  }
  hit.stamps.push(now);
  buckets.set(key, hit);
  return { ok: true, remaining: limit - hit.stamps.length, retryAfterMs: 0 };
}

/** Best-effort client IP from proxy headers. */
export function clientIp(req: NextRequest): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "unknown";
}

/** Convenience: limit a request by IP under a named bucket. */
export function limitByIp(
  req: NextRequest,
  bucket: string,
  limit: number,
  windowMs: number
): RateLimitResult {
  return rateLimit(`${bucket}:${clientIp(req)}`, limit, windowMs);
}
