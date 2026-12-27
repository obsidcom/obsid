import { getAiProvider } from "@/lib/services/ai";
import { fail, handleError, ok } from "@/lib/services/http";
import { rateLimit } from "@/lib/services/ratelimit";
import { parseAgent, parseTurns } from "@/lib/services/validate";

export async function POST(req: Request) {
  const limited = await rateLimit(req, ["ai","aiDaily"]);
  if (limited) return limited;
  const body = await req.json().catch(() => null);
  const messages = parseTurns(body?.messages);
  if (!messages) return fail("invalid_input", "The conversation could not be read. Please try again.", 400);
  const agent = body?.agent ? parseAgent(body.agent) : undefined;
  if (body?.agent && !agent) return fail("invalid_input", "The selected agent is incomplete.", 400);
  try {
    return ok(await getAiProvider().chat({ messages, agent: agent ?? undefined }));
  } catch (e) {
    return handleError(e);
  }
}
