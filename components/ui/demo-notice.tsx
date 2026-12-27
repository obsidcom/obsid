import { Info } from "lucide-react";
import { cn } from "@/lib/utils";

/** Consistent label for anything that is a demo / placeholder rather than a live service. */
export function DemoNotice({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div role="note" className={cn("flex items-start gap-2.5 rounded-xl border border-info/25 bg-info/5 px-3.5 py-2.5 text-sm text-info", className)}>
      <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
      <div className="text-info/90">{children}</div>
    </div>
  );
}
