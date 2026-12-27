import { fail, handleError, ok } from "@/lib/services/http";
import { rateLimit } from "@/lib/services/ratelimit";
import { searchSymbols } from "@/lib/services/market";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const limited = await rateLimit(req, ["market"]);
  if (limited) return limited;
  const q = (new URL(req.url).searchParams.get("q") ?? "").trim();
  if (q.length < 1 || q.length > 30) return fail("invalid_input", "Type 1 to 30 characters to search.", 400);
  try {
    return ok(await searchSymbols(q));
  } catch (e) {
    return handleError(e);
  }
}
