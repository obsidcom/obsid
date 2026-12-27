import { cn } from "@/lib/utils";

const tones = { active: "bg-lime", paused: "bg-warn", draft: "bg-subtle", completed: "bg-lime", failed: "bg-danger", cancelled: "bg-subtle" } as const;

/** Small status light. Active states glow and pulse; resting states are still. `md` adds a ring for timelines. */
export function StatusDot({ status, size = "sm", className }: { status: keyof typeof tones; size?: "sm" | "md"; className?: string }) {
  const live = status === "active";
  const dim = size === "md" ? "size-3.5" : "size-2";
  return (
    <span className={cn("relative inline-flex shrink-0", dim, className)} aria-hidden>
      {live && <span className="absolute inset-0 animate-ping rounded-full bg-lime/60 [animation-duration:2.4s]" />}
      <span className={cn("relative rounded-full", dim, tones[status], size === "md" && "ring-4 ring-base", (live || status === "completed") && "shadow-[0_0_8px_2px_rgba(245,245,245,0.45)]")} />
    </span>
  );
}
