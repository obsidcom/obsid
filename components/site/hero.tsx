"use client";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useRef } from "react";
import { CinematicScene } from "@/components/site/cinematic-scene";
import { ButtonLink } from "@/components/ui/button";

const ease = [0.22, 1, 0.36, 1] as const;

function Line({ children, delay, className }: { children: React.ReactNode; delay: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <span className="block overflow-hidden pb-[0.08em]">
      <motion.span
        className={`block ${className ?? ""}`}
        initial={reduce ? false : { y: "105%" }}
        animate={{ y: 0 }}
        transition={{ duration: 1.1, delay, ease }}
      >
        {children}
      </motion.span>
    </span>
  );
}

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const fieldY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const fieldOpacity = useTransform(scrollYProgress, [0, 0.9], [1, 0.25]);
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", "-12%"]);

  const fade = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 14 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.9, delay, ease },
  });

  return (
    <section ref={ref} className="relative isolate -mt-16 flex min-h-[100svh] items-center overflow-hidden pt-16">
      {/* Network layer with depth + parallax */}
      <motion.div className="absolute inset-0 -z-10" style={reduce ? undefined : { y: fieldY, opacity: fieldOpacity }}>
        <motion.div className="size-full" initial={reduce ? false : { opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 2.2, ease }}>
          <CinematicScene variant="structure" focus="right" className="size-full [mask-image:radial-gradient(100%_90%_at_68%_45%,black_40%,transparent_88%)]" />
        </motion.div>
      </motion.div>

      {/* Atmosphere: legibility scrim on the text side, lime light, seamless fade into the next section */}
      <div className="absolute inset-0 -z-10 [mask-image:linear-gradient(180deg,transparent_0%,black_14%,black_86%,transparent_100%)] bg-[linear-gradient(90deg,color-mix(in_oklab,var(--color-base)_85%,transparent)_0%,color-mix(in_oklab,var(--color-base)_65%,transparent)_35%,transparent_70%)] max-md:bg-[linear-gradient(180deg,transparent_0%,color-mix(in_oklab,var(--color-base)_55%,transparent)_45%,color-mix(in_oklab,var(--color-base)_65%,transparent)_75%,transparent_100%)]" aria-hidden />
      <div className="glow-layer absolute inset-0 -z-10 bg-[radial-gradient(45%_55%_at_75%_40%,rgba(245,245,245,0.10),transparent_70%)]" aria-hidden />

      <motion.div className="container-x py-20 sm:py-24" style={reduce ? undefined : { y: contentY }}>
        <div className="max-w-[52rem]">
          <motion.p className="eyebrow-pill" {...fade(0.1)}>
            <span className="relative flex size-5 items-center justify-center rounded-full bg-lime/15">
              <span className="pulse-soft size-1.5 rounded-full bg-lime shadow-[0_0_8px_2px_rgba(245,245,245,0.6)]" />
            </span>
            OBSID · AI Network
          </motion.p>

          <h1 className="display-xl mt-8">
            <Line delay={0.2}>Intelligence</Line>
            <Line delay={0.32} className="text-gradient">Without Boundaries.</Line>
          </h1>

          <motion.p className="lede mt-8 max-w-[34rem]" {...fade(0.6)}>
            An interconnected intelligence network where systems, ideas, and intelligence evolve together.
          </motion.p>

          <motion.div className="mt-11 flex flex-col gap-3 sm:flex-row" {...fade(0.75)}>
            <ButtonLink href="#intelligence" size="lg">Enter the Network <ArrowRight className="size-4" /></ButtonLink>
            <ButtonLink href="/dashboard" size="lg" variant="secondary">Open Dashboard</ButtonLink>
          </motion.div>
        </div>
      </motion.div>

      <motion.a
        href="#intelligence"
        aria-label="Scroll to the next section"
        className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 text-[0.7rem] uppercase tracking-[0.25em] text-subtle transition-colors hover:text-fg md:flex"
        {...fade(1.1)}
      >
        Scroll
        <span className="relative h-12 w-px overflow-hidden bg-line-strong" aria-hidden>
          <motion.span className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-transparent via-lime to-transparent"
            animate={reduce ? undefined : { y: ["-100%", "200%"] }} transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }} />
        </span>
      </motion.a>
    </section>
  );
}
