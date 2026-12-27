import { fail, handleError, ok } from "@/lib/services/http";
import { rateLimit } from "@/lib/services/ratelimit";
import { getQuotes, SYMBOL_RE } from "@/lib/services/market";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const limited = await rateLimit(req, ["market"]);
  if (limited) return limited;
  const raw = new URL(req.url).searchParams.get("symbols") ?? "";
  const symbols = [...new Set(raw.toUpperCase().split(",").map((s) => s.trim()).filter(Boolean))];
  if (!symbols.length || symbols.length > 12 || !symbols.every((s) => SYMBOL_RE.test(s))) return fail("invalid_input", "Provide 1 to 12 valid ticker symbols.", 400);
  try {
    return ok(await getQuotes(symbols));
  } catch (e) {
    return handleError(e);
  }
}
