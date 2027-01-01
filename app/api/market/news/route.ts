import { fail, handleError, ok } from "@/lib/services/http";
import { getNews, SYMBOL_RE } from "@/lib/services/market";
import { rateLimit } from "@/lib/services/ratelimit";

export const dynamic = "force-dynamic";

/** GET /api/market/news            → latest general market news
 *  GET /api/market/news?symbol=NVDA → that company's news from the past week */
export async function GET(req: Request) {
  const limited = await rateLimit(req, ["market"]);
  if (limited) return limited;
  const raw = new URL(req.url).searchParams.get("symbol");
  const symbol = raw ? raw.trim().toUpperCase() : undefined;
  if (symbol && !SYMBOL_RE.test(symbol)) return fail("invalid_input", "Provide one valid ticker symbol.", 400);
  try {
    return ok(await getNews(symbol));
  } catch (e) {
    return handleError(e);
  }
}
