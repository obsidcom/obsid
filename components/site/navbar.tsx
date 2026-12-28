"use client";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/site/logo";
import { SocialIcon } from "@/components/site/social-icon";
import { ButtonLink } from "@/components/ui/button";
import { mainNav, site, liveSocials } from "@/lib/site";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

const ease = [0.22, 1, 0.36, 1] as const;

function MenuIcon({ open }: { open: boolean }) {
  return (
    <span className="relative block h-3 w-[18px]" aria-hidden>
      <span className={cn("absolute left-0 h-[1.5px] w-full rounded bg-fg transition-all duration-300 ease-out", open ? "top-1/2 -translate-y-1/2 rotate-45" : "top-0")} />
      <span className={cn("absolute left-0 h-[1.5px] rounded bg-fg transition-all duration-300 ease-out", open ? "top-1/2 w-full -translate-y-1/2 -rotate-45" : "bottom-0 w-2/3")} />
    </span>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const { state, ready } = useStore();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" && open) { setOpen(false); toggleRef.current?.focus(); } };
    const onResize = () => window.innerWidth >= 1280 && setOpen(false);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => { document.removeEventListener("keydown", onKey); window.removeEventListener("resize", onResize); document.body.style.overflow = ""; };
  }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const signedIn = ready && !!state.user;

  return (
    <header className="sticky top-0 z-50">
      <div className={cn("transition-[padding] duration-500 ease-out", scrolled && !open ? "md:px-4 md:pt-3" : "md:px-0 md:pt-0")}>
        <nav
          aria-label="Main"
          className={cn(
            "mx-auto flex h-16 items-center justify-between gap-6 border-b px-5 transition-all duration-500 ease-out md:px-8",
            scrolled || open
              ? "border-line/70 bg-base/75 backdrop-blur-xl backdrop-saturate-150"
              : "border-transparent bg-transparent",
            scrolled && !open && "md:max-w-[78rem] md:rounded-full md:border md:shadow-[0_10px_40px_-20px_rgba(0,0,0,0.8)]",
          )}
        >
          <Logo className="relative z-10" />

          <ul className="hidden items-center xl:flex" onMouseLeave={() => setHovered(null)}>
            {mainNav.map((item) => {
              const active = isActive(item.href);
              return (
                <li key={item.href} className="relative">
                  <Link
                    href={item.href}
                    onMouseEnter={() => setHovered(item.href)}
                    onFocus={() => setHovered(item.href)}
                    aria-current={active ? "page" : undefined}
                    className={cn("relative z-10 block whitespace-nowrap rounded-full px-3 py-2 text-[0.875rem] transition-colors duration-200 2xl:px-3.5", active ? "text-fg" : "text-muted hover:text-fg")}
                  >
                    {item.label}
                  </Link>
                  {hovered === item.href && (
                    <motion.span layoutId="nav-hover" className="absolute inset-0 rounded-full bg-elevated/80" transition={{ type: "spring", stiffness: 420, damping: 36 }} aria-hidden />
                  )}
                  {active && (
                    <motion.span layoutId="nav-active" className="absolute -bottom-[3px] left-1/2 size-1 -translate-x-1/2 rounded-full bg-lime shadow-[0_0_10px_2px_rgba(245,245,245,0.6)]" transition={{ type: "spring", stiffness: 380, damping: 32 }} aria-hidden />
                  )}
                </li>
              );
            })}
          </ul>

          <div className="hidden items-center gap-1.5 xl:flex">
            {liveSocials.map((s) => (
              <a key={s.key} href={s.href!} target="_blank" rel="noopener noreferrer" aria-label={`OBSID on ${s.label}`} title={`${s.label} · ${s.handle}`}
                className="grid size-8 place-items-center rounded-full text-muted transition-colors hover:bg-elevated/70 hover:text-fg">
                <SocialIcon name={s.key} className="size-[15px]" />
              </a>
            ))}
            <span className="mx-1 h-4 w-px bg-line" aria-hidden />
            {signedIn ? (
              <ButtonLink href="/dashboard" size="sm">Dashboard <ArrowRight className="size-3.5" /></ButtonLink>
            ) : (
              <>
                <ButtonLink href="/dashboard" variant="ghost" size="sm">Dashboard</ButtonLink>
                <ButtonLink href="/sign-in" size="sm">Sign In</ButtonLink>
              </>
            )}
          </div>

          <button
            ref={toggleRef}
            className="relative z-10 grid size-10 place-items-center rounded-full border border-line bg-surface/60 transition-colors hover:border-lime/40 xl:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((v) => !v)}
          >
            <MenuIcon open={open} />
          </button>
        </nav>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-nav"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.25, delay: 0.1 } }}
            transition={{ duration: 0.3 }}
            className="fixed inset-x-0 bottom-0 top-16 overflow-y-auto bg-base/95 backdrop-blur-2xl xl:hidden"
          >
            <div className="glow-layer pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(60%_70%_at_80%_0%,rgba(245,245,245,0.12),transparent_70%)]" aria-hidden />
            <motion.div
              className="container-x relative flex min-h-full flex-col pb-[max(2rem,env(safe-area-inset-bottom))] pt-6"
              initial="hidden"
              animate="show"
              exit="hidden"
              variants={{ hidden: { transition: { staggerChildren: 0.02, staggerDirection: -1 } }, show: { transition: { staggerChildren: 0.045, delayChildren: 0.05 } } }}
            >
              <ul>
                {mainNav.map((item) => {
                  const active = isActive(item.href);
                  return (
                    <motion.li key={item.href} variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.45, ease } } }}>
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={cn("group flex items-center justify-between border-b border-line/60 py-[1.05rem] font-display text-[1.65rem] font-medium tracking-[-0.03em] transition-colors", active ? "text-fg" : "text-muted active:text-fg")}
                      >
                        <span className="flex items-center gap-3">
                          <span className={cn("size-1.5 rounded-full transition-colors", active ? "bg-lime shadow-[0_0_10px_2px_rgba(245,245,245,0.5)]" : "bg-line-strong")} aria-hidden />
                          {item.label}
                        </span>
                        <ArrowUpRight className="size-5 text-subtle transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-lime" aria-hidden />
                      </Link>
                    </motion.li>
                  );
                })}
              </ul>
              <motion.div variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.45, ease } } }} className="mt-auto pt-10">
                <div className="mb-5 flex gap-2">
                  {liveSocials.map((s) => (
                    <a key={s.key} href={s.href!} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-line px-3.5 py-2 text-sm text-muted transition-colors hover:border-lime/40 hover:text-fg">
                      <SocialIcon name={s.key} className="size-4" /> {s.handle}
                    </a>
                  ))}
                </div>
                <p className="mb-4 text-sm text-subtle">{site.tagline}</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <ButtonLink href="/dashboard" variant="secondary" size="lg">Open Dashboard</ButtonLink>
                  {signedIn ? null : <ButtonLink href="/sign-in" size="lg">Sign In</ButtonLink>}
                </div>
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
