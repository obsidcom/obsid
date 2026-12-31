"use client";
import { Check, Link2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { shareClient, type ShareInput } from "@/lib/client/share";

/** Publishes the answer as a read-only link and copies it. Nothing is shared until this is pressed. */
export function ShareButton({ item, className, compact = false }: { item: ShareInput; className?: string; compact?: boolean }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [url, setUrl] = useState<string | null>(null);

  const share = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const link = url ?? `${location.origin}${(await shareClient.create(item)).path}`;
      setUrl(link);
      let copied = false;
      try { await navigator.clipboard.writeText(link); copied = true; } catch { /* clipboard blocked: show the link instead */ }
      toast({ title: copied ? "Share link copied" : "Share link created", text: copied ? "Anyone with the link can read this answer." : link });
    } catch (e) {
      toast({ tone: "error", title: "Couldn't create a link", text: (e as Error).message });
    } finally {
      setBusy(false);
    }
  };

  const label = url ? "Copy link" : busy ? "Creating link…" : "Share";
  if (compact)
    return (
      <button onClick={share} disabled={busy} className={className ?? "inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs text-subtle hover:bg-elevated hover:text-fg disabled:opacity-60"} aria-label="Share this answer as a link">
        {url ? <Check className="size-3.5" /> : <Link2 className="size-3.5" />} {label}
      </button>
    );
  return <Button size="sm" variant="ghost" onClick={share} disabled={busy} className={className}>{url ? <Check className="size-3.5" /> : <Link2 className="size-3.5" />} {label}</Button>;
}
