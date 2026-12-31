import "server-only";
import { randomBytes } from "node:crypto";
import { Redis } from "@upstash/redis";

/** A shared answer: a read-only copy of AI output that the author chose to publish as a link. */
export interface SharedItem {
  id: string;
  title: string;
  text: string;
  /** where it came from, e.g. "OBSID Assistant", "Relay", "Daily brief" */
  source: string;
  mode: "live" | "simulated";
  createdAt: string;
}

const TTL_DAYS = 90;
const redis = process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN ? Redis.fromEnv() : null;
// Without Redis, links live in this server's memory and are lost when it restarts.
const memory = new Map<string, SharedItem>();

export const shareStore = {
  /** true when links survive restarts (Upstash Redis) */
  durable: Boolean(redis),
  ttlDays: TTL_DAYS,
  async put(input: Omit<SharedItem, "id" | "createdAt">): Promise<SharedItem> {
    const item: SharedItem = { ...input, id: randomBytes(9).toString("base64url"), createdAt: new Date().toISOString() };
    if (redis) await redis.set(`obsid:share:${item.id}`, item, { ex: TTL_DAYS * 86_400 });
    else {
      memory.set(item.id, item);
      if (memory.size > 2000) memory.delete(memory.keys().next().value!);
    }
    return item;
  },
  async get(id: string): Promise<SharedItem | null> {
    if (!/^[A-Za-z0-9_-]{8,24}$/.test(id)) return null;
    if (redis) {
      try { return (await redis.get<SharedItem>(`obsid:share:${id}`)) ?? null; } catch (e) { console.error("[share]", e); return null; }
    }
    return memory.get(id) ?? null;
  },
};
