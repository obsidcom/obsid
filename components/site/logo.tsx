import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("size-7", className)} aria-hidden>
      <defs>
        <linearGradient id="obsid-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#8a8a8a" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="30" height="30" rx="9" fill="#141414" stroke="#383838" />
      {/* Faceted "O": an obsidian-cut octagon with a single facet line and a lit node at the core */}
      <path d="M16 6.5 22.7 9.3 25.5 16 22.7 22.7 16 25.5 9.3 22.7 6.5 16 9.3 9.3Z" fill="none" stroke="url(#obsid-g)" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M16 6.5 16 12.5" stroke="url(#obsid-g)" strokeWidth="1.4" strokeLinecap="round" opacity=".7" />
      <circle cx="16" cy="16" r="2.6" fill="#f5f5f5" />
    </svg>
  );
}

export function Logo({ className, href = "/" }: { className?: string; href?: string }) {
  return (
    <Link href={href} className={cn("inline-flex items-center gap-2.5", className)} aria-label="OBSID home">
      <LogoMark />
      <span className="font-display text-[1.05rem] font-semibold tracking-[0.18em]">OBSID</span>
    </Link>
  );
}
