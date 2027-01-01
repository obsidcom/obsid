"use client";
import Link from "next/link";
import { Logo } from "@/components/site/logo";
import { SocialIcon } from "@/components/site/social-icon";
import { useToast } from "@/components/ui/toast";
import { TokenAddress } from "@/components/site/token-band";
import { mainNav, site, socials, token } from "@/lib/site";

const ecosystem = [
  { href: "/dashboard/assistant", label: "AI Assistant" },
  { href: "/dashboard/agents", label: "Agent Studio" },
  { href: "/dashboard/workspace", label: "Workspace" },
  { href: "/dashboard/finance", label: "Finance Intelligence" },
];
const company = [
  { href: "/about", label: "About" },
  { href: "/docs", label: "Documentation" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Service" },
];

export function Footer() {
  const toast = useToast();
  return (
    <footer className="border-t border-line/80 bg-ink/40">
      <div className="container-x grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="max-w-xs">
          <Logo />
          <p className="mt-5 font-display text-lg text-fg">{site.tagline}</p>
          <p className="mt-1 text-sm text-muted">{site.secondary}</p>
          <div className="mt-6 flex gap-2">
            {socials.map((s) => s.href ? (
              <a key={s.key} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={`OBSID on ${s.label}`}
                className="grid size-9 place-items-center rounded-full border border-line text-muted transition-colors hover:border-lime/50 hover:text-fg">
                <SocialIcon name={s.key} />
              </a>
            ) : (
              <button
                key={s.key}
                onClick={() => toast({ tone: "info", title: `${s.label} is coming soon`, text: "This channel is not live yet." })}
                aria-label={`${s.label} (coming soon)`}
                className="grid size-9 place-items-center rounded-full border border-line text-muted transition-colors hover:border-lime/50 hover:text-fg"
              >
                <SocialIcon name={s.key} />
              </button>
            ))}
          </div>
        </div>
        <FooterCol title="Navigate" links={mainNav.map((n) => ({ href: n.href, label: n.label }))} />
        <FooterCol title="Ecosystem" links={ecosystem} />
        <FooterCol title="Company" links={company} />
      </div>
      <div className="border-t border-line/60">
        <div className="container-x flex flex-col gap-2 py-6 text-xs text-subtle sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} OBSID. All rights reserved.</p>
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <a href={token.launchpad.href} target="_blank" rel="noopener noreferrer" className="text-muted transition-colors hover:text-fg">
              {token.ticker} on {token.chain}
            </a>
            <span aria-hidden>·</span>
            <TokenAddress short className="!rounded-lg !px-2 !py-1" />
          </p>
          <p>Live AI by Google Gemini. Market data by Finnhub.</p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div>
      <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-subtle">{title}</h3>
      <ul className="mt-4 space-y-2.5">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="text-sm text-muted transition-colors hover:text-fg">{l.label}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
