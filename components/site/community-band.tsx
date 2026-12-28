"use client";
import { NeuralField } from "@/components/site/neural-field";
import { Reveal } from "@/components/site/reveal";
import { SocialIcon } from "@/components/site/social-icon";
import { useToast } from "@/components/ui/toast";
import { socials } from "@/lib/site";

export function CommunityBand() {
  const toast = useToast();
  return (
    <section id="community" className="relative isolate overflow-hidden py-24 md:py-36">
      <NeuralField className="absolute inset-0 -z-10 size-full opacity-60 [mask-image:radial-gradient(70%_70%_at_50%_50%,black,transparent)]" density={0.4} pulses />
      <div className="container-x">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="eyebrow flex items-center justify-center gap-3"><span className="h-px w-6 bg-lime/70" aria-hidden />Community<span className="h-px w-6 bg-lime/70" aria-hidden /></p>
          <h2 className="display-lg mt-5">Build the Future Together.</h2>
          <p className="lede mx-auto mt-6 max-w-lg">Join a growing community exploring the possibilities of connected intelligence.</p>
        </Reveal>
        <Reveal delay={0.1} className="mx-auto mt-12 flex max-w-3xl flex-wrap justify-center gap-3">
          {socials.map((s) => {
            const cls = "group inline-flex items-center gap-2.5 rounded-full border border-line bg-surface/70 py-2 pl-2 pr-5 backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-lime/50";
            const inner = (
              <>
                <span className="grid size-8 place-items-center rounded-full bg-ink text-muted transition-colors group-hover:text-lime"><SocialIcon name={s.key} /></span>
                <span className="text-sm font-medium">{s.label}</span>
                <span className="text-xs text-subtle">{s.href ? s.handle : "Soon"}</span>
              </>
            );
            return s.href ? (
              <a key={s.key} href={s.href} target="_blank" rel="noopener noreferrer" className={cls} aria-label={`OBSID on ${s.label}: ${s.handle}`}>{inner}</a>
            ) : (
              <button key={s.key} className={cls}
                onClick={() => toast({ tone: "info", title: `${s.label} community is coming soon`, text: "We'll publish the official link here once the channel opens." })}>{inner}</button>
            );
          })}
        </Reveal>
      </div>
    </section>
  );
}
