import { createHash } from "node:crypto";
import { getAiProvider } from "@/lib/services/ai";
import { buildContext, claimRun, parseWatchlist, releaseRun } from "@/lib/services/context";
import { fail, handleError, ok } from "@/lib/services/http";
import { rateLimit } from "@/lib/services/ratelimit";
import { sse } from "@/lib/services/sse";
import { parseAgent, parseText } from "@/lib/services/validate";

export async function POST(req: Request) {
  const limited = await rateLimit(req, ["ai","aiDaily"]);
  if (limited) return limited;
  const body = await req.json().catch(() => null);
  const agent = parseAgent(body?.agent);
  const task = parseText(body?.task);
  if (!agent) return fail("invalid_input", "Agent details are missing or invalid.", 400);
  if (!task) return fail("invalid_input", "Describe the task for this run (max 12,000 characters).", 400);

  const visitor = (req.headers.get("x-forwarded-for")?.split(",")[0] || req.headers.get("x-real-ip") || "local").trim();
  const key = createHash("sha256").update(`${visitor}|${agent.name}|${task}`).digest("hex");
  if (!claimRun(key)) return fail("conflict", "This task is already running for this agent. Wait for it to finish.", 409);
  const provider = getAiProvider();

  if (body?.stream === true) {
    return sse(async (send) => {
      try {
        const context = await buildContext(task, parseWatchlist(body?.watchlist));
        const usedMarketData = Boolean(context.market);
        send("meta", { mode: provider.live ? "live" : "simulated", provider: provider.id, usedMarketData });
        const res = await provider.runAgentStream({ agent, task, context, signal: req.signal, onDelta: (t) => send("delta", { t }) });
        send("done", { mode: res.mode, provider: res.provider, usedMarketData });
      } finally {
        releaseRun(key);
      }
    });
  }

  try {
    const context = await buildContext(task, parseWatchlist(body?.watchlist));
    return ok({ ...(await provider.runAgent({ agent, task, context })), usedMarketData: Boolean(context.market) });
  } catch (e) {
    return handleError(e);
  } finally {
    releaseRun(key);
  }
}
