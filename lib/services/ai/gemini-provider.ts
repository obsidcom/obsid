import "server-only";
import { agentRunPrompt, chatSystem, summarySystem, UpstreamError } from "./prompts";
import { ProviderNotConfiguredError, type AiProvider, type AiResult, type AiTurn } from "./types";

/**
 * Google Gemini via its REST API (server-side only). The key is read from GEMINI_API_KEY
 * and is never sent to the browser. Supports one-shot and streaming generation.
 */
const ID = "gemini";
const model = () => process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
/** Tried in order when the main model is busy (503) or unavailable (404). */
const FALLBACKS = ["gemini-flash-lite-latest", "gemini-3.1-flash-lite"];
const BASE = "https://generativelanguage.googleapis.com/v1beta/models";

const keyOrThrow = () => {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new ProviderNotConfiguredError(ID);
  return key;
};
const models = () => [model(), ...FALLBACKS.filter((m) => m !== model())];
const body = (system: string, messages: AiTurn[]) => JSON.stringify({
  systemInstruction: { parts: [{ text: system }] },
  contents: messages.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
  generationConfig: { maxOutputTokens: 4096 },
});
// Only move on to a fallback when the model itself is busy or gone; auth and quota errors won't improve
const retryable = (e: unknown) => e instanceof UpstreamError && [404, 500, 503].includes(e.status);

async function failure(res: Response, m: string): Promise<never> {
  const detail = await res.text().catch(() => "");
  console.error("[gemini]", m, res.status, detail.slice(0, 300));
  throw new UpstreamError(res.status === 429 ? "The free AI quota is used up for now. Please try again in a minute." : "The AI model could not respond. Please try again.", res.status, res.status === 429);
}

type Candidate = { candidates?: { content?: { parts?: { text?: string }[] } }[] };
const textOf = (j: Candidate) => j.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";

async function generate(system: string, messages: AiTurn[]): Promise<AiResult> {
  const key = keyOrThrow();
  let last: unknown;
  for (const m of models()) {
    try {
      const res = await fetch(`${BASE}/${encodeURIComponent(m)}:generateContent`, {
        method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": key }, body: body(system, messages),
        signal: AbortSignal.timeout(30_000),
      }).catch(() => { throw new UpstreamError("The AI model took too long to respond. Please try again.", 504); });
      if (!res.ok) await failure(res, m);
      const text = textOf((await res.json()) as Candidate).trim();
      if (!text) throw new UpstreamError("The AI model returned an empty response. Try rephrasing.", 502);
      return { mode: "live", provider: ID, text };
    } catch (e) {
      last = e;
      if (!retryable(e)) throw e;
    }
  }
  throw last;
}

/**
 * Streaming generation over Gemini's server-sent events. Fallback models are tried only
 * before any text has been sent, so a reply never switches models halfway through.
 */
async function generateStream(system: string, messages: AiTurn[], onDelta: (t: string) => void, signal?: AbortSignal): Promise<AiResult> {
  const key = keyOrThrow();
  let last: unknown;
  for (const m of models()) {
    let started = false;
    try {
      const abort = signal ? AbortSignal.any([signal, AbortSignal.timeout(90_000)]) : AbortSignal.timeout(90_000);
      const res = await fetch(`${BASE}/${encodeURIComponent(m)}:streamGenerateContent?alt=sse`, {
        method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": key }, body: body(system, messages), signal: abort,
      }).catch((e) => {
        if (signal?.aborted) throw e;
        throw new UpstreamError("The AI model took too long to respond. Please try again.", 504);
      });
      if (!res.ok || !res.body) await failure(res, m);
      const reader = res.body!.getReader();
      const dec = new TextDecoder();
      let buf = "", full = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        let nl: number;
        while ((nl = buf.indexOf("\n")) >= 0) {
          const line = buf.slice(0, nl).trim();
          buf = buf.slice(nl + 1);
          if (!line.startsWith("data:")) continue;
          try {
            const piece = textOf(JSON.parse(line.slice(5).trim()) as Candidate);
            if (piece) { started = true; full += piece; onDelta(piece); }
          } catch { /* partial or keep-alive line */ }
        }
      }
      if (!full.trim()) throw new UpstreamError("The AI model returned an empty response. Try rephrasing.", 502);
      return { mode: "live", provider: ID, text: full.trim() };
    } catch (e) {
      last = e;
      if (started || !retryable(e)) throw e;
    }
  }
  throw last;
}

export const geminiProvider: AiProvider = {
  id: ID,
  label: `Google Gemini (${model()})`,
  live: true,
  chat: ({ messages, agent, context }) => generate(chatSystem(agent, context), messages),
  runAgent: ({ agent, task, context }) => { const p = agentRunPrompt(agent, task, context); return generate(p.system, p.messages); },
  summarize: ({ text }) => generate(summarySystem(), [{ role: "user", content: text }]),
  chatStream: ({ messages, agent, context, onDelta, signal }) => generateStream(chatSystem(agent, context), messages, onDelta, signal),
  runAgentStream: ({ agent, task, context, onDelta, signal }) => { const p = agentRunPrompt(agent, task, context); return generateStream(p.system, p.messages, onDelta, signal); },
};
