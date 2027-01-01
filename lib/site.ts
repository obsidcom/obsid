export const site = {
  name: "OBSID",
  tagline: "Intelligence Without Boundaries.",
  secondary: "One Network. Infinite Intelligence.",
  description:
    "An interconnected intelligence network where systems, ideas, and intelligence evolve together.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
};

export const mainNav = [
  { href: "/", label: "Home" },
  { href: "/intelligence", label: "Intelligence" },
  { href: "/agents", label: "AI Agents" },
  { href: "/finance", label: "Finance" },
  { href: "/infrastructure", label: "Infrastructure" },
  { href: "/ecosystem", label: "Ecosystem" },
  { href: "/insights", label: "Insights" },
  { href: "/docs", label: "Documentation" },
] as const;

/** Official channels. href=null => not live yet (shown as "Soon"). */
export const socials: { key: string; label: string; handle?: string; href: string | null }[] = [
  { key: "x", label: "X", handle: "@obsidrun", href: "https://x.com/obsidrun" },
  { key: "github", label: "GitHub", handle: "obsidcom/obsid", href: "https://github.com/obsidcom/obsid" },
  { key: "discord", label: "Discord", href: null },
  { key: "telegram", label: "Telegram", href: null },
];
/** Live channels only, for compact placements like the navbar */
export const liveSocials = socials.filter((s) => s.href);

/** $OBSID community token on X Layer. The address is used only to link the Xeno token page (verified); it is not shown on the site. */
export const token = {
  ticker: "$OBSID",
  name: "Obsid",
  chain: "X Layer",
  address: "0xdc5fe78e9c73cf8f6bea0c8314e0860c4fc94baa",
  launchpad: { label: "Xeno", href: "https://xeno.cash/token/0xdc5fe78e9c73cf8f6bea0c8314e0860c4fc94baa" },
} as const;
