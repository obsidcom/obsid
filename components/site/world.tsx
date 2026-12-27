"use client";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";
import { CinematicScene, type SceneVariant } from "@/components/site/cinematic-scene";
import { cn } from "@/lib/utils";

const ease = [0.22, 1, 0.36, 1] as const;

/**
 * A cinematic visual layer with scroll parallax and soft edges that dissolve into black,
 * so consecutive sections read as one continuous journey.
 */
export function WorldVisual({ variant, className, focus = "center", parallax = 8, fade = "y", intensity = 1 }: {
  variant: SceneVariant; className?: string; focus?: "left" | "center" | "right"; parallax?: number; fade?: "y" | "x-left" | "x-right" | "radial" | "none"; intensity?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [`${parallax}%`, `-${parallax}%`]);
  const masks = {
    y: "[mask-image:linear-gradient(180deg,transparent_0%,black_18%,black_82%,transparent_100%)]",
    "x-left": "[mask-image:radial-gradient(80%_75%_at_42%_50%,black_35%,transparent_82%)]",
    "x-right": "[mask-image:radial-gradient(80%_75%_at_58%_50%,black_35%,transparent_82%)]",
    radial: "[mask-image:radial-gradient(65%_65%_at_50%_50%,black_40%,transparent_85%)]",
    none: "",
  };
  return (
    <div ref={ref} className={cn("pointer-events-auto overflow-hidden", masks[fade], className)} aria-hidden>
      <motion.div className="size-full" style={reduce ? undefined : { y }}
        initial={reduce ? false : { opacity: 0, scale: 1.04 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true, margin: "-10%" }} transition={{ duration: 1.6, ease }}>
        <CinematicScene variant={variant} focus={focus} intensity={intensity} className="size-full" />
      </motion.div>
    </div>
  );
}

/** Minimal editorial text block used across the landing worlds. */
export function WorldText({ eyebrow, title, text, link, align = "left", className, children }: {
  eyebrow: string; title: React.ReactNode; text?: string; link?: { href: string; label: string }; align?: "left" | "center"; className?: string; children?: React.ReactNode;
}) {
  const reduce = useReducedMotion();
  const item = (i: number) => ({
    initial: reduce ? false : { opacity: 0, y: 18 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "-60px" },
    transition: { duration: 0.9, delay: i * 0.08, ease },
  });
  return (
    <div className={cn(align === "center" && "mx-auto text-center", className)}>
      <motion.p {...item(0)} className={cn("eyebrow flex items-center gap-3", align === "center" && "justify-center")}>
        <span className="h-px w-6 bg-lime/70" aria-hidden />{eyebrow}
      </motion.p>
      <motion.h2 {...item(1)} className="display-lg mt-5">{title}</motion.h2>
      {text && <motion.p {...item(2)} className={cn("lede mt-6 max-w-md", align === "center" && "mx-auto")}>{text}</motion.p>}
      {children && <motion.div {...item(3)} className="mt-8">{children}</motion.div>}
      {link && (
        <motion.div {...item(4)} className="mt-8">
          <Link href={link.href} className="group inline-flex items-center gap-1.5 text-sm font-medium text-lime transition-colors hover:text-lime-soft">
            {link.label} <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </motion.div>
      )}
    </div>
  );
}

/** Quiet list of linked rows (no cards) used for ecosystem systems and applications. */
export function WorldLinks({ items }: { items: { label: string; text: string; href: string }[] }) {
  return (
    <ul className="divide-y divide-line border-y border-line">
      {items.map((it) => (
        <li key={it.href}>
          <Link href={it.href} className="group flex items-center gap-4 py-4 transition-colors">
            <span className="size-1.5 shrink-0 rounded-full bg-line-strong transition-all duration-300 group-hover:bg-lime group-hover:shadow-[0_0_10px_2px_rgba(245,245,245,0.5)]" aria-hidden />
            <span className="min-w-0 flex-1">
              <span className="block font-display text-lg tracking-tight transition-colors group-hover:text-lime-soft">{it.label}</span>
              <span className="block text-sm text-subtle">{it.text}</span>
            </span>
            <ArrowUpRight className="size-4 shrink-0 text-subtle transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-lime" aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  );
}
