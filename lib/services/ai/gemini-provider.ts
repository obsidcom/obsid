import "server-only";
import { agentRunPrompt, chatSystem, summarySystem, UpstreamError } from "./prompts";
import { ProviderNotConfiguredError, type AiProvider, type AiResult, type AiTurn } from "./types";

/**
 * Google Gemini via its REST API (server-side only). The key is read from GEMINI_API_KEY
 * and is never sent to the browser.
 */
const ID = "gemini";
const model = () => process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
/** Tried in order when the main model is busy (503) or unavailable (404). */
const FALLBACKS = ["gemini-flash-lite-latest", "gemini-3.1-flash-lite"];

async function generate(system: string, messages: AiTurn[]): Promise<AiResult> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new ProviderNotConfiguredError(ID);
  const models = [model(), ...FALLBACKS.filter((m) => m !== model())];
  let last: unknown;
  for (const m of models) {
    try {
      return await call(key, m, system, messages);
    } catch (e) {
      last = e;
      // Only move on when the model itself is busy or gone; auth and quota errors won't improve
      if (!(e instanceof UpstreamError) || ![404, 500, 503].includes(e.status)) throw e;
    }
  }
  throw last;
}

async function call(key: string, m: string, system: string, messages: AiTurn[]): Promise<AiResult> {
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: messages.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
      generationConfig: { maxOutputTokens: 4096 },
    }),
    signal: AbortSignal.timeout(30_000),
  }).catch(() => { throw new UpstreamError("The AI model took too long to respond. Please try again.", 504); });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    console.error("[gemini]", m, res.status, detail.slice(0, 300));
    throw new UpstreamError(res.status === 429 ? "The free AI quota is used up for now. Please try again in a minute." : "The AI model could not respond. Please try again.", res.status, res.status === 429);
  }
  const json = (await res.json()) as { candidates?: { content?: { parts?: { text?: string }[] }; finishReason?: string }[] };
  const text = json.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("").trim();
  if (!text) throw new UpstreamError("The AI model returned an empty response. Try rephrasing.", 502);
  return { mode: "live", provider: ID, text };
}

export const geminiProvider: AiProvider = {
  id: ID,
  label: `Google Gemini (${model()})`,
  live: true,
  chat: ({ messages, agent, context }) => generate(chatSystem(agent, context), messages),
  runAgent: ({ agent, task, context }) => { const p = agentRunPrompt(agent, task, context); return generate(p.system, p.messages); },
  summarize: ({ text }) => generate(summarySystem(), [{ role: "user", content: text }]),
};
