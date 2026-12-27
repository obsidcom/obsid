import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { CinematicScene, type SceneVariant } from "./cinematic-scene";
import { Reveal, RevealGroup, RevealItem } from "./reveal";

/**
 * Page section. `divider` draws a glowing hairline at the top, used between sections so the
 * page reads as one continuous surface rather than stacked boxes.
 */
const glows = {
  left: "bg-[radial-gradient(40%_50%_at_0%_40%,rgba(245,245,245,0.06),transparent_70%)]",
  right: "bg-[radial-gradient(40%_50%_at_100%_45%,rgba(245,245,245,0.06),transparent_70%)]",
  center: "bg-[radial-gradient(45%_45%_at_50%_60%,rgba(245,245,245,0.07),transparent_70%)]",
};

/** Cinematic band behind a section's heading: strongest top-right, fading before the content below. */
function SceneBand({ variant }: { variant: SceneVariant }) {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[560px] opacity-80 [mask-image:radial-gradient(70%_60%_at_50%_30%,black_30%,transparent_80%)] md:h-[640px] md:[mask-image:radial-gradient(55%_65%_at_72%_38%,black_30%,transparent_80%)]" aria-hidden>
      <CinematicScene variant={variant} focus="right" className="size-full" intensity={0.9} />
    </div>
  );
}

export function Section({ id, className, children, divider = false, glow, scene }: { id?: string; className?: string; children: React.ReactNode; divider?: boolean; glow?: keyof typeof glows; scene?: SceneVariant }) {
  return (
    <section id={id} className={cn("relative isolate py-20 sm:py-24 md:py-32", className)}>
      {scene && <SceneBand variant={scene} />}
      {glow && <div className={cn("glow-layer pointer-events-none absolute inset-0 -z-10", glows[glow])} aria-hidden />}
      {divider && (
        <div className="absolute inset-x-0 top-0 mx-auto max-w-[76rem]" aria-hidden>
          <div className="divider" />
          <span className="absolute left-1/2 top-0 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-lime shadow-[0_0_12px_3px_rgba(245,245,245,0.45)]" />
        </div>
      )}
      <div className="container-x">{children}</div>
    </section>
  );
}

export function SectionHeading({ eyebrow, title, text, align = "left", className }: {
  eyebrow?: string; title: string; text?: string; align?: "left" | "center"; className?: string;
}) {
  return (
    <Reveal className={cn("max-w-3xl", align === "center" && "mx-auto text-center", className)}>
      {eyebrow && (
        <p className={cn("eyebrow flex items-center gap-3", align === "center" && "justify-center")}>
          <span className="h-px w-6 bg-lime/70" aria-hidden />
          {eyebrow}
        </p>
      )}
      <h2 className="display-lg mt-5">{title}</h2>
      {text && <p className="lede mt-6 max-w-xl">{text}</p>}
    </Reveal>
  );
}

export interface Feature { icon: LucideIcon; title: string; text: string }

export function FeatureGrid({ features, columns = 3 }: { features: Feature[]; columns?: 2 | 3 | 4 }) {
  return (
    <RevealGroup className={cn("grid gap-3 sm:grid-cols-2 sm:gap-4", columns === 3 && "lg:grid-cols-3", columns === 4 && "lg:grid-cols-4")}>
      {features.map((f) => (
        <RevealItem key={f.title}>
          <div className="card card-hover group h-full p-6 md:p-7">
            <div className="grid size-10 place-items-center rounded-xl border border-line bg-ink text-lime transition-colors duration-300 group-hover:border-lime/40">
              <f.icon className="size-5" aria-hidden />
            </div>
            <h3 className="mt-6 text-[1.05rem] font-medium tracking-tight">{f.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{f.text}</p>
          </div>
        </RevealItem>
      ))}
    </RevealGroup>
  );
}

export function PageHero({ eyebrow, title, text, children, scene }: { eyebrow: string; title: string; text: string; children?: React.ReactNode; scene?: SceneVariant }) {
  return (
    <section className="relative overflow-hidden pb-16 pt-14 sm:pt-20 md:pb-24 md:pt-28">
      {scene ? (
        <div className="pointer-events-none absolute inset-0 [mask-image:radial-gradient(75%_85%_at_50%_40%,black_35%,transparent_85%)] md:[mask-image:radial-gradient(60%_90%_at_72%_45%,black_35%,transparent_85%)]" aria-hidden>
          <CinematicScene variant={scene} focus="right" className="size-full" />
        </div>
      ) : null}
      {scene ? (
        <div className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(180deg,transparent_0%,black_14%,black_86%,transparent_100%)] bg-[linear-gradient(90deg,color-mix(in_oklab,var(--color-base)_85%,transparent)_0%,color-mix(in_oklab,var(--color-base)_70%,transparent)_32%,transparent_62%)] max-md:bg-[linear-gradient(180deg,transparent_0%,color-mix(in_oklab,var(--color-base)_65%,transparent)_55%,transparent_100%)]" aria-hidden />
      ) : (
        <div className="grid-bg absolute inset-0 opacity-50" aria-hidden />
      )}
      <div className="glow-layer absolute inset-x-0 -top-40 h-[520px] bg-[radial-gradient(50%_60%_at_50%_30%,rgba(245,245,245,0.10),transparent_70%)]" aria-hidden />
      <div className="container-x relative">
        <Reveal className="max-w-3xl">
          <p className="eyebrow flex items-center gap-3"><span className="h-px w-6 bg-lime/70" aria-hidden />{eyebrow}</p>
          <h1 className="display-lg mt-6 !text-[clamp(2.5rem,7vw,5rem)] !leading-[0.98]">{title}</h1>
          <p className="lede mt-7 max-w-2xl">{text}</p>
          {children && <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap">{children}</div>}
        </Reveal>
      </div>
    </section>
  );
}
