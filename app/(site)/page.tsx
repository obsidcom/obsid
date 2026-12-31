import { ArrowRight } from "lucide-react";
import { Hero } from "@/components/site/hero";
import { TokenBand } from "@/components/site/token-band";
import { WorldLinks, WorldText, WorldVisual } from "@/components/site/world";
import { ButtonLink } from "@/components/ui/button";

/**
 * The OBSID landing page: eight cinematic worlds, each with its own visual and
 * composition. Visuals dissolve into black at their edges so the page reads as one
 * continuous journey.
 */
export default function HomePage() {
  return (
    <>
      {/* 01 — HERO · AI NETWORK (full-screen, text left) */}
      <Hero />

      {/* 02 — INTELLIGENCE (full-bleed helix, editorial text bottom-left) */}
      <section id="intelligence" className="relative isolate flex min-h-[105svh] items-end overflow-hidden">
        <WorldVisual variant="helix" className="absolute inset-0 -z-10" parallax={6} fade="y" />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,transparent_0%,color-mix(in_oklab,var(--color-base)_65%,transparent)_14%,color-mix(in_oklab,var(--color-base)_45%,transparent)_34%,transparent_62%)]" aria-hidden />
        <div className="container-x pb-20 md:pb-28">
          <WorldText
            eyebrow="Intelligence"
            title={<>Intelligence,<br />encoded.</>}
            text="The same intelligent core is written into every part of OBSID, the way a code runs through every cell."
            link={{ href: "/intelligence", label: "Explore intelligence" }}
            className="max-w-xl"
          />
        </div>
      </section>

      {/* 03 — NETWORK (split: interactive visual left, text right) */}
      <section id="network" className="relative isolate overflow-hidden py-16 md:py-0">
        <div className="grid items-center md:min-h-[95svh] md:grid-cols-[1.25fr_0.75fr]">
          <WorldVisual variant="network" className="relative h-[60svh] md:h-[95svh]" parallax={4} fade="x-left" />
          <div className="container-x md:pl-0 md:pr-16">
            <WorldText
              eyebrow="Network"
              title={<>A network that thinks together.</>}
              text="Nodes find each other, share context, and pass signals on. Move your cursor through the field and watch it reach for you."
              link={{ href: "/agents", label: "See how agents connect" }}
            />
          </div>
        </div>
      </section>

      {/* 04 — NEURAL CORE (centred showcase: title above, vast visual, caption below) */}
      <section id="neural-core" className="relative isolate overflow-hidden pt-24 md:pt-32">
        <div className="container-x">
          <WorldText eyebrow="Neural core" title="The mind at the centre." align="center" className="max-w-2xl" />
        </div>
        <WorldVisual variant="brain" className="relative mx-auto -mt-6 h-[62svh] w-full md:h-[80svh]" parallax={5} fade="radial" />
        <div className="container-x -mt-10 pb-24 text-center md:pb-32">
          <p className="lede mx-auto max-w-md">Context, memory, and reasoning pulse through one core, so every response begins with understanding.</p>
          <ButtonLink href="/dashboard/assistant" variant="secondary" className="mt-8">Talk to the assistant <ArrowRight className="size-4" /></ButtonLink>
        </div>
      </section>

      {/* 05 — ECOSYSTEM (asymmetric: text and systems left, orbital visual bleeding right) */}
      <section id="ecosystem" className="relative isolate overflow-hidden py-16 md:py-0">
        <div className="grid items-center md:min-h-[100svh] md:grid-cols-[0.8fr_1.2fr]">
          <div className="container-x order-2 md:order-1 md:pr-0">
            <div className="md:ml-auto md:max-w-md">
              <WorldText eyebrow="Ecosystem" title="Many systems. One orbit." text="Each part of OBSID moves on its own path, and they keep exchanging light." />
              <div className="mt-10">
                <WorldLinks items={[
                  { label: "AI Intelligence", text: "The reasoning layer", href: "/intelligence" },
                  { label: "AI Agents", text: "Intelligence in motion", href: "/agents" },
                  { label: "AI Finance", text: "Calm financial clarity", href: "/finance" },
                  { label: "Infrastructure", text: "The secure foundation", href: "/infrastructure" },
                ]} />
              </div>
            </div>
          </div>
          <WorldVisual variant="orbits" className="relative order-1 h-[60svh] md:order-2 md:h-[100svh]" parallax={6} fade="x-right" />
        </div>
      </section>

      {/* 06 — DATA FLOW (full-width band: centred text above a wide stream) */}
      <section id="data-flow" className="relative isolate overflow-hidden pt-24 md:pt-32">
        <div className="container-x">
          <WorldText eyebrow="Data flow" title="Information, in motion." text="Data travels through OBSID as light: secure, traceable, and always flowing." align="center" className="max-w-2xl"
            link={{ href: "/infrastructure#architecture", label: "See the architecture" }} />
        </div>
        <WorldVisual variant="streams" className="relative mt-4 h-[55svh] w-full md:h-[70svh]" parallax={3} fade="y" />
      </section>

      {/* 07 — APPLICATIONS (split: modular visual left, applications right) */}
      <section id="applications" className="relative isolate overflow-hidden py-16 md:py-0">
        <div className="grid items-center md:min-h-[95svh] md:grid-cols-[1.1fr_0.9fr]">
          <WorldVisual variant="modules" className="relative h-[55svh] md:h-[90svh]" parallax={5} fade="x-left" />
          <div className="container-x md:pl-4 md:pr-16">
            <WorldText eyebrow="Applications" title="Intelligence you can use." text="Modules switch on, connect, and hand work to each other." />
            <div className="mt-10 max-w-md">
              <WorldLinks items={[
                { label: "AI Assistant", text: "Ask, plan, and draft", href: "/dashboard/assistant" },
                { label: "Agent Studio", text: "Build and run agents", href: "/dashboard/agents" },
                { label: "Workspace", text: "Tasks, projects, documents", href: "/dashboard/workspace" },
                { label: "Finance Intelligence", text: "Allocation and risk, explained", href: "/dashboard/finance" },
              ]} />
            </div>
          </div>
        </div>
      </section>

      {/* 08 — FINAL (full-screen emerald core) */}
      <section id="final" className="relative isolate flex min-h-[100svh] items-end justify-center overflow-hidden">
        <WorldVisual variant="core" className="absolute inset-0 -z-10" parallax={0} fade="radial" />
        <div className="container-x pb-24 pt-[52svh] text-center md:pb-32">
          <WorldText eyebrow="OBSID" title={<>One Network.<br /><span className="text-gradient">Infinite Intelligence.</span></>} align="center" className="max-w-3xl">
            <div className="flex flex-col justify-center gap-3 sm:flex-row">
              <ButtonLink href="/dashboard" size="lg">Enter OBSID <ArrowRight className="size-4" /></ButtonLink>
              <ButtonLink href="/ecosystem" size="lg" variant="secondary">Explore the ecosystem</ButtonLink>
            </div>
          </WorldText>
        </div>
      </section>

      <TokenBand />
    </>
  );
}
