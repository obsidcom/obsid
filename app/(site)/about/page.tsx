import type { Metadata } from "next";
import { Compass, Eye, Handshake, ShieldCheck } from "lucide-react";
import { CommunityBand } from "@/components/site/community-band";
import { TokenBand } from "@/components/site/token-band";
import { Faq } from "@/components/site/faq";
import { FinalCta } from "@/components/site/final-cta";
import { Reveal } from "@/components/site/reveal";
import { FeatureGrid, PageHero, Section, SectionHeading } from "@/components/site/section";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "About", description: "Why OBSID exists, what we believe, and where the platform is today." };

export default function AboutPage() {
  return (
    <>
      <PageHero eyebrow="About OBSID" title="Building a calmer, more connected kind of intelligence." text="OBSID is an AI ecosystem designed around one idea: intelligent tools are most useful when they work together, explain themselves, and leave people in control.">
        <ButtonLink href="/ecosystem">See the ecosystem</ButtonLink>
        <ButtonLink href="/docs" variant="secondary">Read the documentation</ButtonLink>
      </PageHero>
      <Section divider>
        <div className="grid gap-12 lg:grid-cols-2">
          <SectionHeading eyebrow="Our view" title="Technology should connect, not fragment." />
          <Reveal delay={0.1} className="space-y-5 text-lg leading-relaxed text-muted">
            <p>Most digital tools still live in separate places. Assistants forget what you did elsewhere, automation is hard to trust, and financial tools compete for attention instead of supporting good decisions.</p>
            <p>OBSID brings these pieces into one environment: a shared intelligence layer, focused agents, a workspace, and finance tools built on the same principles of clarity and control.</p>
          </Reveal>
        </div>
      </Section>
      <Section divider>
        <SectionHeading eyebrow="Principles" title="What guides every decision." />
        <div className="mt-12">
          <FeatureGrid columns={4} features={[
            { icon: Eye, title: "Honest by design", text: "Every result is labelled live or simulated. We never pretend an AI action happened when it didn't." },
            { icon: ShieldCheck, title: "Secure underneath", text: "Keys and sensitive operations stay on the server, never in the browser." },
            { icon: Compass, title: "Clarity over noise", text: "Fewer numbers, more understanding. Interfaces that help people think." },
            { icon: Handshake, title: "People in control", text: "Agents run when you start them, pause when you say, and keep a history." },
          ]} />
        </div>
      </Section>
      <Section divider>
        <div className="card p-8 md:p-12">
          <p className="eyebrow">Where we are</p>
          <h2 className="mt-4 max-w-2xl text-3xl font-semibold md:text-4xl">An early, working preview.</h2>
          <p className="mt-5 max-w-2xl leading-relaxed text-muted">
            The website and dashboard are functional today. The Assistant, agent runs, and document summaries run on a live AI model, and Finance shows live market quotes with their source and the time of the last trade. If a service isn&apos;t connected, OBSID falls back to a simulated mode that is always clearly labelled. Your workspace is saved in your browser, with optional account sync.
          </p>
        </div>
      </Section>
      <Section id="faq" divider>
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <SectionHeading eyebrow="FAQ" title="Questions, answered honestly." />
          <Reveal delay={0.1}><Faq /></Reveal>
        </div>
      </Section>
      <CommunityBand />
      <TokenBand className="!pt-0" />
      <FinalCta />
    </>
  );
}
