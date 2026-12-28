import { fail, handleError, ok } from "@/lib/services/http";
import { getMetrics, SYMBOL_RE } from "@/lib/services/market";
import { rateLimit } from "@/lib/services/ratelimit";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const limited = await rateLimit(req, ["market"]);
  if (limited) return limited;
  const symbol = (new URL(req.url).searchParams.get("symbol") ?? "").trim().toUpperCase();
  if (!SYMBOL_RE.test(symbol)) return fail("invalid_input", "Provide one valid ticker symbol.", 400);
  try {
    return ok(await getMetrics(symbol));
  } catch (e) {
    return handleError(e);
  }
}
