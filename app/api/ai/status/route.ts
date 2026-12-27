import { getAiProvider } from "@/lib/services/ai";
import { ok } from "@/lib/services/http";

export const dynamic = "force-dynamic";

export function GET() {
  const ai = getAiProvider();
  return ok({ provider: ai.id, label: ai.label, live: ai.live });
}
