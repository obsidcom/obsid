"use client";
import { useEffect, useState } from "react";
import { systemClient, type SystemStatus } from "@/lib/client/ai";

/**
 * Service status from the server, shared by every component on the page.
 * A failed request (for example while the server restarts) is retried with backoff, and
 * again when the tab regains focus or the connection comes back, so the UI never stays
 * stuck on an old failure.
 */
let cached: SystemStatus | null = null;
let failed = false;
let pending: Promise<void> | null = null;
let retryTimer: ReturnType<typeof setTimeout> | null = null;
let attempt = 0;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

function load() {
  if (cached || pending) return;
  pending = systemClient.status()
    .then((s) => { cached = s; failed = false; attempt = 0; })
    .catch(() => {
      failed = true;
      // 1 s, 2 s, 4 s … up to 30 s between attempts
      const delay = Math.min(30_000, 1000 * 2 ** attempt++);
      if (retryTimer) clearTimeout(retryTimer);
      retryTimer = setTimeout(() => { retryTimer = null; load(); }, delay);
    })
    .finally(() => { pending = null; notify(); });
}

function retryNow() {
  if (cached) return;
  if (retryTimer) { clearTimeout(retryTimer); retryTimer = null; }
  attempt = 0;
  load();
}

export function useSystemStatus() {
  const [, force] = useState(0);
  useEffect(() => {
    const l = () => force((n) => n + 1);
    listeners.add(l);
    load();
    window.addEventListener("focus", retryNow);
    window.addEventListener("online", retryNow);
    return () => {
      listeners.delete(l);
      window.removeEventListener("focus", retryNow);
      window.removeEventListener("online", retryNow);
    };
  }, []);
  // error = the latest attempt failed and no status has been received yet
  return { status: cached, error: !cached && failed };
}

/**
 * true when a real AI model backs responses; false when the server reports simulated mode;
 * null while unknown (loading, or the server is briefly unreachable). Each reply still carries
 * its own live/simulated label from the server, so an unknown status never mislabels output.
 */
export function useAiStatus() {
  const { status } = useSystemStatus();
  return status ? status.ai.live : null;
}
