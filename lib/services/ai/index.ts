import "server-only";
import { geminiProvider } from "./gemini-provider";
import { simulatedProvider } from "./simulated-provider";
import type { AiProvider } from "./types";

export * from "./types";

/**
 * Provider registry. Select with OBSID_AI_PROVIDER (server env). Options: "simulated",
 * "gemini". Unknown values, or a provider without its key, fall back to simulated.
 *
 * To add a real provider later:
 *   1. Create ./<name>-provider.ts implementing AiProvider (read its key from process.env here, server-side).
 *   2. Add it to `registry` below.
 *   3. Set OBSID_AI_PROVIDER=<name> in the server environment.
 */
const registry: Record<string, { provider: AiProvider; configured: () => boolean }> = {
  simulated: { provider: simulatedProvider, configured: () => true },
  gemini: { provider: geminiProvider, configured: () => Boolean(process.env.GEMINI_API_KEY) },
};

/** The selected provider, or the simulated one when it is unknown or its key is missing. */
export function getAiProvider(): AiProvider {
  const id = (process.env.OBSID_AI_PROVIDER || "simulated").toLowerCase();
  const entry = registry[id];
  return entry && entry.configured() ? entry.provider : simulatedProvider;
}
