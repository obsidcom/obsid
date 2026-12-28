import { handleError, ok } from "@/lib/services/http";
import { getMarketStatus } from "@/lib/services/market";
import { rateLimit } from "@/lib/services/ratelimit";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const limited = await rateLimit(req, ["market"]);
  if (limited) return limited;
  try {
    return ok(await getMarketStatus());
  } catch (e) {
    return handleError(e);
  }
}
