import "server-only";
import { errorPayload } from "./http";

export type SendEvent = (event: string, data: unknown) => void;

/**
 * Server-Sent Events response. `run` streams events through `send`; any thrown error becomes
 * an `error` event with a friendly message. Writes after the visitor disconnects are ignored.
 */
export function sse(run: (send: SendEvent) => Promise<void>): Response {
  const enc = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let open = true;
      const send: SendEvent = (event, data) => {
        if (!open) return;
        try { controller.enqueue(enc.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)); } catch { open = false; }
      };
      try {
        await run(send);
      } catch (e) {
        const { code, message } = errorPayload(e);
        send("error", { code, message });
      } finally {
        open = false;
        try { controller.close(); } catch { /* already closed */ }
      }
    },
  });
  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "X-Accel-Buffering": "no",
      Connection: "keep-alive",
    },
  });
}
