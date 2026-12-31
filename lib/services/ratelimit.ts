import "server-only";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { fail } from "./http";

/**
 * Per-visitor rate limits for routes that spend paid or limited quota (AI, market data).
 * Uses Upstash Redis when configured, so limits hold across server instances and restarts.
 * Without it, a small in-memory limiter is used (fine for a single server).
 */
type Bucket = "ai" | "aiDaily" | "market" | "share";
const RULES: Record<Bucket, { tokens: number; window: `${number} ${"s" | "m" | "h" | "d"}`; ms: number; message: string }> = {
  ai: { tokens: 15, window: "1 m", ms: 60_000, message: "You're sending requests quickly. Please wait a moment and try again." },
  aiDaily: { tokens: 200, window: "1 d", ms: 86_400_000, message: "Daily AI limit reached. It resets within 24 hours." },
  market: { tokens: 40, window: "1 m", ms: 60_000, message: "Too many market data requests. Please wait a minute." },
  share: { tokens: 20, window: "1 h", ms: 3_600_000, message: "You've created a lot of share links. Try again in an hour." },
};

const redis = process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN ? Redis.fromEnv() : null;

const limiters = redis
  ? (Object.fromEntries(
      (Object.keys(RULES) as Bucket[]).map((b) => [b, new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(RULES[b].tokens, RULES[b].window), prefix: `obsid:rl:${b}` })]),
    ) as Record<Bucket, Ratelimit>)
  : null;

// In-memory fallback: fixed window per bucket + visitor
const memory = new Map<string, { count: number; reset: number }>();
function memoryLimit(bucket: Bucket, id: string) {
  const now = Date.now();
  const key = `${bucket}:${id}`;
  const rule = RULES[bucket];
  let entry = memory.get(key);
  if (!entry || entry.reset <= now) { entry = { count: 0, reset: now + rule.ms }; memory.set(key, entry); }
  entry.count++;
  if (memory.size > 5000) for (const [k, v] of memory) if (v.reset <= now) memory.delete(k);
  return { success: entry.count <= rule.tokens, reset: entry.reset };
}

export const rateLimitService = () =>
  redis ? ({ id: "upstash", label: "Upstash Redis", live: true } as const) : ({ id: "memory", label: "In-memory (this server)", live: false } as const);

function visitor(req: Request) {
  const h = req.headers;
  return (h.get("x-forwarded-for")?.split(",")[0] || h.get("x-real-ip") || "local").trim().slice(0, 64);
}

/** Returns a 429 response when any bucket is exhausted, otherwise null. */
export async function rateLimit(req: Request, buckets: Bucket[]): Promise<Response | null> {
  const id = visitor(req);
  for (const b of buckets) {
    let res: { success: boolean; reset: number };
    try {
      res = limiters ? await limiters[b].limit(id) : memoryLimit(b, id);
    } catch (e) {
      // If Redis is unreachable, fall back rather than blocking every request
      console.error("[ratelimit]", e);
      res = memoryLimit(b, id);
    }
    if (!res.success) {
      const retry = Math.max(1, Math.ceil((res.reset - Date.now()) / 1000));
      const r = fail("rate_limited", RULES[b].message, 429);
      r.headers.set("Retry-After", String(retry));
      return r;
    }
  }
  return null;
}
