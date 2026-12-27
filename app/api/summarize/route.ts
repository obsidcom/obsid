import { getAiProvider } from "@/lib/services/ai";
import { fail, handleError, ok } from "@/lib/services/http";
import { rateLimit } from "@/lib/services/ratelimit";
import { parseText } from "@/lib/services/validate";

export async function POST(req: Request) {
  const limited = await rateLimit(req, ["ai","aiDaily"]);
  if (limited) return limited;
  const body = await req.json().catch(() => null);
  const text = parseText(body?.text, 20000);
  if (!text) return fail("invalid_input", "Text is required (max 20,000 characters).", 400);
  if (text.length < 40) return fail("invalid_input", "Write at least a few sentences to summarise.", 400);
  try {
    return ok(await getAiProvider().summarize({ text }));
  } catch (e) {
    return handleError(e);
  }
}
