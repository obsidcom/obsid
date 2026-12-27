import type { Metadata } from "next";
import { ArrowRight, Blocks, Code, KeyRound, Lock, Network, Server } from "lucide-react";
import { ArchitectureFlow } from "@/components/site/architecture-flow";
import { FinalCta } from "@/components/site/final-cta";
import { InfraLayers } from "@/components/site/infra-layers";
import { Reveal } from "@/components/site/reveal";
import { FeatureGrid, PageHero, Section, SectionHeading } from "@/components/site/section";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "Infrastructure", description: "Scalable, adaptable, secure infrastructure powering the OBSID ecosystem." };

export default function InfrastructurePage() {
  return (
    <>
      <PageHero scene="lattice" eyebrow="AI Infrastructure" title="The Foundation of Intelligent Innovation." text="Powering connected experiences through scalable, adaptable, and intelligent technology infrastructure.">
        <ButtonLink href="#architecture">View architecture <ArrowRight className="size-4" /></ButtonLink>
        <ButtonLink href="/docs#architecture" variant="secondary">Read the docs</ButtonLink>
      </PageHero>
      <Section divider>
        <SectionHeading eyebrow="Layers" title="One foundation, every experience." text="Applications sit on agents, agents on intelligence, and everything on a secure infrastructure layer." />
        <Reveal delay={0.1} className="mt-12 md:mt-16"><InfraLayers /></Reveal>
      </Section>
      <Section divider>
        <FeatureGrid columns={3} features={[
          { icon: Server, title: "Intelligent infrastructure", text: "A single service layer for every model call, with consistent error handling." },
          { icon: Lock, title: "Secure architecture", text: "Secrets are read only on the server and never reach the browser." },
          { icon: Network, title: "System connectivity", text: "Clear contracts for auth, data, agents, and integrations." },
          { icon: Code, title: "Developer integration", text: "Typed TypeScript interfaces and documented route handlers." },
          { icon: Blocks, title: "Scalable technology", text: "Stateless route handlers ready to scale horizontally." },
          { icon: KeyRound, title: "Graceful degradation", text: "Every service reports whether it's live or simulated, and the UI labels it." },
        ]} />
      </Section>
      <Section id="architecture" divider glow="center">
        <SectionHeading eyebrow="Architecture" title="How a request moves through OBSID." text="From the interface to the provider behind it, with a clear line between what runs in the browser and what stays on the server." />
        <Reveal className="mt-12 md:mt-16"><ArchitectureFlow /></Reveal>
      </Section>
      <FinalCta />
    </>
  );
}
