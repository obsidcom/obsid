import { cn } from "@/lib/utils";

type Tone = "lime" | "neutral" | "warn" | "danger" | "info";
const tones: Record<Tone, string> = {
  lime: "bg-lime/10 text-lime border-lime/25",
  neutral: "bg-elevated text-muted border-line",
  warn: "bg-warn/10 text-warn border-warn/25",
  danger: "bg-danger/10 text-danger border-danger/25",
  info: "bg-info/10 text-info border-info/25",
};

export function Badge({ tone = "neutral", dot, className, children }: { tone?: Tone; dot?: boolean; className?: string; children: React.ReactNode }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium", tones[tone], className)}>
      {dot && <span className={cn("size-1.5 rounded-full bg-current", tone === "lime" && "pulse-soft")} aria-hidden />}
      {children}
    </span>
  );
}
