"use client";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Bot, BriefcaseBusiness, LayoutDashboard, LogIn, LogOut, Menu, MessagesSquare, Settings, Wallet, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CinematicScene, type SceneVariant } from "@/components/site/cinematic-scene";
import { Logo } from "@/components/site/logo";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/toast";
import { auth } from "@/lib/client/auth";
import { useStore } from "@/lib/store";
import { useAiStatus, useSystemStatus } from "@/lib/use-ai-status";
import { cn } from "@/lib/utils";

export const dashNav = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/assistant", label: "AI Assistant", icon: MessagesSquare },
  { href: "/dashboard/agents", label: "AI Agents", icon: Bot },
  { href: "/dashboard/workspace", label: "Workspace", icon: BriefcaseBusiness },
  { href: "/dashboard/finance", label: "Finance", icon: Wallet },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const active = (href: string) => (href === "/dashboard" ? pathname === href : pathname.startsWith(href));
  return (
    <ul className="space-y-1">
      {dashNav.map((n) => (
        <li key={n.href}>
          <Link href={n.href} onClick={onNavigate} aria-current={active(n.href) ? "page" : undefined}
            className={cn("flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors", active(n.href) ? "bg-elevated text-fg shadow-[inset_0_0_0_1px_var(--color-line)]" : "text-muted hover:bg-elevated/60 hover:text-fg")}>
            <n.icon className={cn("size-4", active(n.href) && "text-lime")} aria-hidden />
            {n.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function UserBlock() {
  const { state, update, log, ready } = useStore();
  const toast = useToast();
  const router = useRouter();
  if (!ready) return <div className="h-14" />;
  if (!state.user)
    return (
      <Link href="/sign-in" className="flex items-center gap-3 rounded-xl border border-line px-3 py-2.5 text-sm text-muted hover:border-lime/40 hover:text-fg">
        <LogIn className="size-4" aria-hidden /> Sign in <span className="ml-auto text-xs text-subtle">Guest</span>
      </Link>
    );
  return (
    <div className="flex items-center gap-3 rounded-xl border border-line p-2.5">
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-lime/15 font-medium text-lime">{state.user.name.charAt(0).toUpperCase()}</span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{state.user.name}</p>
        <p className="truncate text-xs text-subtle">{state.user.email}</p>
      </div>
      <button
        aria-label="Sign out"
        onClick={async () => { await auth.signOut(); update((s) => ({ ...s, user: null })); log("Signed out"); toast({ tone: "info", title: "Signed out" }); router.push("/"); }}
        className="rounded-lg p-2 text-subtle hover:bg-elevated hover:text-fg"
      >
        <LogOut className="size-4" />
      </button>
    </div>
  );
}

function AiStatus() {
  const { status, error } = useSystemStatus();
  const live = status ? status.ai.live : null;
  // the server couldn't be reached yet (e.g. restarting): say so instead of implying demo mode
  if (error) return <Badge tone="warn" dot>Reconnecting…</Badge>;
  if (live === null) return <Badge>Checking…</Badge>;
  return live ? <Badge tone="lime" dot>AI connected</Badge> : <Badge tone="info">Simulated AI · Demo</Badge>;
}

/** Each dashboard feature has its own cinematic motif. */
const featureScenes: { prefix: string; variant: SceneVariant; intensity: number }[] = [
  { prefix: "/dashboard/assistant", variant: "sphere", intensity: 0.55 },
  { prefix: "/dashboard/agents", variant: "streams", intensity: 0.8 },
  { prefix: "/dashboard/workspace", variant: "helix", intensity: 0.75 },
  { prefix: "/dashboard/finance", variant: "waves", intensity: 0.8 },
  { prefix: "/dashboard/settings", variant: "lattice", intensity: 0.7 },
  { prefix: "/dashboard", variant: "ring", intensity: 0.8 },
];

export const sceneFor = (pathname: string) => featureScenes.find((s) => pathname.startsWith(s.prefix));

function FeatureBackdrop({ pathname }: { pathname: string }) {
  if (!pathname.startsWith("/dashboard/assistant")) return null;
  const scene = sceneFor(pathname);
  if (!scene) return null;
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[460px] [mask-image:radial-gradient(70%_75%_at_50%_15%,black_30%,transparent_80%)] md:h-[520px] md:[mask-image:radial-gradient(55%_80%_at_75%_20%,black_30%,transparent_82%)]" aria-hidden>
      <CinematicScene key={scene.variant} variant={scene.variant} focus="right" intensity={scene.intensity} className="size-full" />
    </div>
  );
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname]);
  const current = dashNav.find((n) => (n.href === "/dashboard" ? pathname === n.href : pathname.startsWith(n.href)));

  const sidebar = (onNavigate?: () => void) => (
    <div className="flex h-full flex-col gap-6 p-4">
      <div className="flex items-center justify-between px-2 pt-2"><Logo href="/dashboard" /></div>
      <nav aria-label="Dashboard"><NavList onNavigate={onNavigate} /></nav>
      <div className="mt-auto space-y-3">
        <Link href="/" className="flex items-center gap-2 px-3 text-sm text-subtle hover:text-fg"><ArrowLeft className="size-4" /> Back to site</Link>
        <UserBlock />
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="sticky top-0 hidden h-dvh border-r border-line bg-ink/50 lg:block">{sidebar()}</aside>

      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-[70] lg:hidden">
            <motion.div className="absolute inset-0 bg-ink/70 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
            <motion.aside initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} transition={{ type: "tween", duration: 0.25 }}
              className="absolute inset-y-0 left-0 w-[82%] max-w-[300px] border-r border-line bg-base" aria-label="Dashboard menu">
              <button onClick={() => setOpen(false)} aria-label="Close menu" className="absolute right-3 top-5 rounded-full p-2 text-muted hover:text-fg"><X className="size-5" /></button>
              {sidebar(() => setOpen(false))}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-40 flex h-16 items-center gap-3 border-b border-line bg-base/80 px-4 backdrop-blur-xl md:px-8">
          <button onClick={() => setOpen(true)} aria-label="Open dashboard menu" aria-expanded={open} className="grid size-10 place-items-center rounded-full border border-line lg:hidden"><Menu className="size-5" /></button>
          <p className="font-display text-[1rem] font-medium">{current?.label ?? "Dashboard"}</p>
          <div className="ml-auto"><AiStatus /></div>
        </header>
        <main id="main" className="relative isolate flex-1 px-4 py-6 md:px-8 md:py-10">
          <FeatureBackdrop pathname={pathname} />
          {children}
        </main>
      </div>
    </div>
  );
}

/**
 * Feature banner: the page title on the left, the feature's cinematic motif living
 * inside the panel on the right. The motif is picked from the current route.
 */
export function FeatureBanner({ title, text, actions, variant, className }: { title: string; text?: string; actions?: React.ReactNode; variant?: SceneVariant; className?: string }) {
  const pathname = usePathname();
  const scene = variant ? { variant, intensity: 0.85 } : sceneFor(pathname);
  return (
    <div className={cn("relative isolate mb-8 overflow-hidden rounded-[1.5rem] border border-line bg-ink/50", className)}>
      {scene && (
        <div className="pointer-events-none absolute inset-0 -z-10 [mask-image:linear-gradient(180deg,black_40%,transparent)] md:[mask-image:linear-gradient(90deg,transparent_15%,black_60%)]" aria-hidden>
          <CinematicScene key={scene.variant} variant={scene.variant} focus="right" intensity={Math.min(1, scene.intensity + 0.15)} className="size-full" />
        </div>
      )}
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(90deg,var(--color-ink)_0%,color-mix(in_oklab,var(--color-ink)_70%,transparent)_40%,transparent_75%)] max-md:bg-[linear-gradient(180deg,transparent_0%,color-mix(in_oklab,var(--color-ink)_75%,transparent)_70%)]" aria-hidden />
      <div className="flex min-h-[170px] flex-col justify-end gap-5 px-6 py-7 md:min-h-[200px] md:flex-row md:items-end md:justify-between md:px-9 md:py-9">
        <div className="max-w-xl">
          <h1 className="font-display text-2xl font-medium tracking-tight md:text-[2.15rem]">{title}</h1>
          {text && <p className="mt-2 text-muted">{text}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
    </div>
  );
}

export function PageTitle(props: { title: string; text?: string; actions?: React.ReactNode }) {
  return <FeatureBanner {...props} />;
}
