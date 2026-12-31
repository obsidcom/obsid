import { fail, handleError, ok } from "@/lib/services/http";
import { rateLimit } from "@/lib/services/ratelimit";
import { shareStore } from "@/lib/services/share";
import { parseText } from "@/lib/services/validate";

/** Publish a read-only copy of an AI answer as a link. Body: { title, text, source, mode }. */
export async function POST(req: Request) {
  const limited = await rateLimit(req, ["share"]);
  if (limited) return limited;
  const body = await req.json().catch(() => null);
  const title = parseText(body?.title, 120);
  const text = parseText(body?.text, 20000);
  const source = parseText(body?.source, 60);
  const mode = body?.mode === "simulated" ? "simulated" : body?.mode === "live" ? "live" : null;
  if (!title || !text || !source || !mode) return fail("invalid_input", "Nothing to share: the answer is empty or too long.", 400);
  try {
    const item = await shareStore.put({ title, text, source, mode });
    return ok({ id: item.id, path: `/s/${item.id}`, durable: shareStore.durable, ttlDays: shareStore.ttlDays });
  } catch (e) {
    return handleError(e);
  }
}
