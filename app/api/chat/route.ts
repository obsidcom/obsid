import { getAiProvider } from "@/lib/services/ai";
import { buildContext, parseWatchlist } from "@/lib/services/context";
import { fail, handleError, ok } from "@/lib/services/http";
import { rateLimit } from "@/lib/services/ratelimit";
import { sse } from "@/lib/services/sse";
import { parseAgent, parseTurns } from "@/lib/services/validate";

export async function POST(req: Request) {
  const limited = await rateLimit(req, ["ai","aiDaily"]);
  if (limited) return limited;
  const body = await req.json().catch(() => null);
  const messages = parseTurns(body?.messages);
  if (!messages) return fail("invalid_input", "The conversation could not be read. Please try again.", 400);
  const agent = body?.agent ? parseAgent(body.agent) : undefined;
  if (body?.agent && !agent) return fail("invalid_input", "The selected agent is incomplete.", 400);
  const provider = getAiProvider();

  // Streaming: text arrives as server-sent events while the model writes
  if (body?.stream === true) {
    return sse(async (send) => {
      const context = await buildContext(messages[messages.length - 1].content, parseWatchlist(body?.watchlist));
      const usedMarketData = Boolean(context.market);
      send("meta", { mode: provider.live ? "live" : "simulated", provider: provider.id, usedMarketData });
      const res = await provider.chatStream({ messages, agent: agent ?? undefined, context, signal: req.signal, onDelta: (t) => send("delta", { t }) });
      send("done", { mode: res.mode, provider: res.provider, usedMarketData });
    });
  }

  try {
    // Finance data for any symbols the latest message mentions (shared, cached service)
    const context = await buildContext(messages[messages.length - 1].content, parseWatchlist(body?.watchlist));
    return ok({ ...(await provider.chat({ messages, agent: agent ?? undefined, context })), usedMarketData: Boolean(context.market) });
  } catch (e) {
    return handleError(e);
  }
}
