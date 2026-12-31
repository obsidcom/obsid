import { NextResponse } from "next/server";

/** Shared response envelope for every API route: { data } on success, { error } on failure. */
export type ApiErrorCode = "invalid_input" | "not_configured" | "rate_limited" | "conflict" | "upstream_error" | "internal";

export function ok<T>(data: T, init?: ResponseInit) {
  return NextResponse.json({ data }, init);
}

export function fail(code: ApiErrorCode, message: string, status: number) {
  return NextResponse.json({ error: { code, message } }, { status });
}

/** Friendly { code, message, status } for any error, shared by JSON responses and streams. */
export function errorPayload(error: unknown): { code: ApiErrorCode; message: string; status: number } {
  if (error instanceof Error && error.name === "ProviderNotConfiguredError") return { code: "not_configured", message: error.message, status: 503 };
  if (error instanceof Error && error.name === "UpstreamError") {
    const e = error as Error & { rateLimited?: boolean };
    return { code: e.rateLimited ? "rate_limited" : "upstream_error", message: e.message, status: e.rateLimited ? 429 : 502 };
  }
  console.error("[api]", error);
  return { code: "internal", message: "Something went wrong on the server.", status: 500 };
}

export function handleError(error: unknown) {
  if (error instanceof Error && error.name === "ProviderNotConfiguredError") return fail("not_configured", error.message, 503);
  if (error instanceof Error && error.name === "UpstreamError") {
    const e = error as Error & { rateLimited?: boolean };
    return fail(e.rateLimited ? "rate_limited" : "upstream_error", e.message, e.rateLimited ? 429 : 502);
  }
  console.error("[api]", error);
  return fail("internal", "Something went wrong on the server.", 500);
}
