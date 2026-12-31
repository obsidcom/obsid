/**
 * Typed fetch wrapper for OBSID API routes. Unwraps { data } and turns every failure
 * (HTTP error, network loss, timeout) into an ApiError with a user-readable message.
 * Aborts requested by the caller are re-thrown as-is (error.name === "AbortError").
 */
export type ClientErrorCode = "invalid_input" | "not_configured" | "rate_limited" | "conflict" | "upstream_error" | "internal" | "network" | "timeout";

export class ApiError extends Error {
  constructor(public code: ClientErrorCode, message: string, public status?: number) {
    super(message);
    this.name = "ApiError";
  }
}

export async function apiRequest<T>(path: string, opts: { method?: "GET" | "POST"; body?: unknown; signal?: AbortSignal; timeoutMs?: number } = {}): Promise<T> {
  const ctrl = new AbortController();
  const timeout = setTimeout(() => ctrl.abort(new DOMException("timeout", "TimeoutError")), opts.timeoutMs ?? 30000);
  const onAbort = () => ctrl.abort(new DOMException("aborted", "AbortError"));
  opts.signal?.addEventListener("abort", onAbort);
  try {
    const res = await fetch(path, {
      method: opts.method ?? (opts.body ? "POST" : "GET"),
      headers: opts.body ? { "Content-Type": "application/json" } : undefined,
      body: opts.body ? JSON.stringify(opts.body) : undefined,
      signal: ctrl.signal,
    });
    const json = await res.json().catch(() => null);
    if (!res.ok || !json || "error" in json) {
      const err = json?.error;
      throw new ApiError(err?.code ?? "internal", err?.message ?? `Request failed (${res.status}).`, res.status);
    }
    return json.data as T;
  } catch (e) {
    if (e instanceof ApiError) throw e;
    if (opts.signal?.aborted) throw new DOMException("aborted", "AbortError");
    if (ctrl.signal.aborted) throw new ApiError("timeout", "The request took too long. Please try again.");
    throw new ApiError("network", "Couldn't reach the server. Check your connection and try again.");
  } finally {
    clearTimeout(timeout);
    opts.signal?.removeEventListener("abort", onAbort);
  }
}

export const isAbort = (e: unknown) => e instanceof DOMException && e.name === "AbortError";

/**
 * POST and read a server-sent event stream. Errors sent before the stream starts (rate limits,
 * validation, conflicts) arrive as normal JSON errors; errors during the stream arrive as an
 * `error` event. Both throw ApiError. The timeout resets whenever data arrives.
 */
export async function apiStream(path: string, opts: { body: unknown; signal?: AbortSignal; idleMs?: number; onEvent: (event: string, data: unknown) => void }): Promise<void> {
  const ctrl = new AbortController();
  const idle = opts.idleMs ?? 45000;
  let timer = setTimeout(() => ctrl.abort(new DOMException("timeout", "TimeoutError")), idle);
  const bump = () => { clearTimeout(timer); timer = setTimeout(() => ctrl.abort(new DOMException("timeout", "TimeoutError")), idle); };
  const onAbort = () => ctrl.abort(new DOMException("aborted", "AbortError"));
  opts.signal?.addEventListener("abort", onAbort);
  try {
    const res = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(opts.body), signal: ctrl.signal });
    const type = res.headers.get("content-type") ?? "";
    if (!res.ok || !type.includes("text/event-stream") || !res.body) {
      const json = await res.json().catch(() => null);
      const err = json?.error;
      throw new ApiError(err?.code ?? "internal", err?.message ?? `Request failed (${res.status}).`, res.status);
    }
    const reader = res.body.getReader();
    const dec = new TextDecoder();
    let buf = "";
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      bump();
      buf += dec.decode(value, { stream: true });
      let sep: number;
      while ((sep = buf.indexOf("\n\n")) >= 0) {
        const block = buf.slice(0, sep);
        buf = buf.slice(sep + 2);
        let event = "message", data = "";
        for (const line of block.split("\n")) {
          if (line.startsWith("event:")) event = line.slice(6).trim();
          else if (line.startsWith("data:")) data += line.slice(5).trim();
        }
        let parsed: unknown = null;
        try { parsed = data ? JSON.parse(data) : null; } catch { continue; }
        if (event === "error") {
          const e = parsed as { code?: ClientErrorCode; message?: string } | null;
          throw new ApiError(e?.code ?? "internal", e?.message ?? "Something went wrong on the server.");
        }
        opts.onEvent(event, parsed);
      }
    }
  } catch (e) {
    if (e instanceof ApiError) throw e;
    if (opts.signal?.aborted) throw new DOMException("aborted", "AbortError");
    if (ctrl.signal.aborted) throw new ApiError("timeout", "The response stopped arriving. Please try again.");
    throw new ApiError("network", "Couldn't reach the server. Check your connection and try again.");
  } finally {
    clearTimeout(timer);
    opts.signal?.removeEventListener("abort", onAbort);
  }
}
