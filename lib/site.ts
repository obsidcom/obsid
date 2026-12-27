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

/** Social profiles are placeholders until official accounts exist. href=null => not live yet. */
export const socials = [
  { key: "x", label: "X", href: null as string | null },
  { key: "discord", label: "Discord", href: null as string | null },
  { key: "telegram", label: "Telegram", href: null as string | null },
  { key: "github", label: "GitHub", href: null as string | null },
];
