import { getAiProvider } from "@/lib/services/ai";
import { fail, handleError, ok } from "@/lib/services/http";
import { rateLimit } from "@/lib/services/ratelimit";
import { parseAgent, parseText } from "@/lib/services/validate";

export async function POST(req: Request) {
  const limited = await rateLimit(req, ["ai","aiDaily"]);
  if (limited) return limited;
  const body = await req.json().catch(() => null);
  const agent = parseAgent(body?.agent);
  const task = parseText(body?.task);
  if (!agent) return fail("invalid_input", "Agent details are missing or invalid.", 400);
  if (!task) return fail("invalid_input", "Describe the task for this run (max 12,000 characters).", 400);
  try {
    return ok(await getAiProvider().runAgent({ agent, task }));
  } catch (e) {
    return handleError(e);
  }
}
