"use client";
import { useEffect, useState } from "react";
import { systemClient, type SystemStatus } from "@/lib/client/ai";

let cached: SystemStatus | null = null;
let pending: Promise<SystemStatus | null> | null = null;

/** Service status from the server (which implementation backs AI, auth, data). null while loading. */
export function useSystemStatus() {
  const [status, setStatus] = useState<SystemStatus | null>(cached);
  const [error, setError] = useState(false);
  useEffect(() => {
    if (cached) return;
    pending ??= systemClient.status().catch(() => null);
    pending.then((s) => {
      if (s) { cached = s; setStatus(s); } else { pending = null; setError(true); }
    });
  }, []);
  return { status, error };
}

/** true when a real AI model backs responses; false for simulated; null while loading. */
export function useAiStatus() {
  const { status, error } = useSystemStatus();
  if (error) return false;
  return status ? status.ai.live : null;
}
