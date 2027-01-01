import { getAiProvider } from "@/lib/services/ai";
import { buildContext, parseWatchlist } from "@/lib/services/context";
import { fail, handleError, ok } from "@/lib/services/http";
import { rateLimit } from "@/lib/services/ratelimit";
import { sse } from "@/lib/services/sse";
import { parseAgent, parseText, parseTurns } from "@/lib/services/validate";

export async function POST(req: Request) {
  const limited = await rateLimit(req, ["ai","aiDaily"]);
  if (limited) return limited;
  const body = await req.json().catch(() => null);
  const messages = parseTurns(body?.messages);
  if (!messages) return fail("invalid_input", "The conversation could not be read. Please try again.", 400);
  const agent = body?.agent ? parseAgent(body.agent) : undefined;
  if (body?.agent && !agent) return fail("invalid_input", "The selected agent is incomplete.", 400);
  const provider = getAiProvider();
  // the user's own Workspace, only present when they turned on "Use my workspace"
  const workspace = body?.workspace ? parseText(body.workspace, 16000) : null;
  if (body?.workspace && !workspace) return fail("invalid_input", "Your workspace is too large to include. Try turning it off for this question.", 400);

  // Streaming: text arrives as server-sent events while the model writes
  if (body?.stream === true) {
    return sse(async (send) => {
      const context = { ...(await buildContext(messages[messages.length - 1].content, parseWatchlist(body?.watchlist))), workspace };
      const usedMarketData = Boolean(context.market);
      send("meta", { mode: provider.live ? "live" : "simulated", provider: provider.id, usedMarketData, usedWorkspace: Boolean(workspace) });
      const res = await provider.chatStream({ messages, agent: agent ?? undefined, context, signal: req.signal, onDelta: (t) => send("delta", { t }) });
      send("done", { mode: res.mode, provider: res.provider, usedMarketData });
    });
  }

  try {
    // Finance data for any symbols the latest message mentions (shared, cached service)
    const context = { ...(await buildContext(messages[messages.length - 1].content, parseWatchlist(body?.watchlist))), workspace };
    return ok({ ...(await provider.chat({ messages, agent: agent ?? undefined, context })), usedMarketData: Boolean(context.market) });
  } catch (e) {
    return handleError(e);
  }
}
