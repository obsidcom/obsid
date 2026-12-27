import { getAiProvider } from "@/lib/services/ai";
import { authService } from "@/lib/services/auth";
import { dataService } from "@/lib/services/db";
import { ok } from "@/lib/services/http";
import { integrations } from "@/lib/services/integrations";
import { marketService } from "@/lib/services/market";
import { rateLimitService } from "@/lib/services/ratelimit";

export const dynamic = "force-dynamic";

/** Which implementation backs each service. The UI uses this to label demo vs live states. */
export function GET() {
  const ai = getAiProvider();
  return ok({
    ai: { provider: ai.id, label: ai.label, live: ai.live },
    auth: { provider: authService.id, label: authService.label, live: authService.live },
    data: { provider: dataService.id, label: dataService.label, live: dataService.live },
    market: marketService(),
    rateLimit: rateLimitService(),
    integrations: integrations.map((i) => ({ key: i.key, name: i.name, connected: false })),
  });
}
