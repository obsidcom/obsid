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
