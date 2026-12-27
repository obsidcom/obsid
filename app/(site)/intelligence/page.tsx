import type { Metadata } from "next";
import { ArrowRight, Brain, GitBranch, MessagesSquare, Network, Repeat, ScanSearch } from "lucide-react";
import { FinalCta } from "@/components/site/final-cta";
import { IntelligenceCore } from "@/components/site/intelligence-core";
import { NeuralField } from "@/components/site/neural-field";
import { Reveal } from "@/components/site/reveal";
import { FeatureGrid, PageHero, Section, SectionHeading } from "@/components/site/section";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "Intelligence", description: "Connected intelligence: AI systems that interact, adapt, and create meaningful digital experiences." };

const flow = [
  { t: "Understand", d: "Read the request and the context it arrives with." },
  { t: "Reason", d: "Work through the problem and decide what's needed." },
  { t: "Connect", d: "Hand work to the right agent or tool when it helps." },
  { t: "Respond", d: "Return a clear answer, and say when it's unsure." },
];

export default function IntelligencePage() {
  return (
    <>
      <PageHero scene="sphere" eyebrow="AI Intelligence" title="Beyond Traditional Intelligence." text="Discover a new approach to connected intelligence, where advanced AI systems interact, adapt, and create meaningful digital experiences.">
        <ButtonLink href="/dashboard/assistant">Try the AI Assistant <ArrowRight className="size-4" /></ButtonLink>
      </PageHero>
      <Section divider glow="right">
        <IntelligenceCore />
      </Section>
      <Section divider>
        <FeatureGrid columns={4} features={[
          { icon: Brain, title: "Intelligent systems", text: "Capable models at the core, reasoning through problems step by step." },
          { icon: MessagesSquare, title: "Context-aware interactions", text: "Conversations keep their thread, so follow-ups feel natural." },
          { icon: Repeat, title: "Adaptive technology", text: "Behaviour adapts to the task, the agent's purpose, and your preferences." },
          { icon: Network, title: "Connected intelligence", text: "One intelligence layer shared by every OBSID product." },
        ]} />
      </Section>
      <Section divider>
        <SectionHeading eyebrow="How it works" title="From question to outcome." text="Every interaction follows the same simple, transparent path." />
        <ol className="mt-12 grid gap-4 md:grid-cols-4">
          {flow.map((s, i) => (
            <Reveal key={s.t} delay={i * 0.06}>
              <li className="card h-full p-6">
                <span className="font-display text-sm text-lime">0{i + 1}</span>
                <h3 className="mt-3 text-lg font-semibold">{s.t}</h3>
                <p className="mt-2 text-sm text-muted">{s.d}</p>
              </li>
            </Reveal>
          ))}
        </ol>
      </Section>
      <Section divider>
        <div className="relative overflow-hidden rounded-[1.75rem] border border-line">
          <NeuralField className="absolute inset-0 size-full opacity-60" density={0.6} />
          <div className="relative grid gap-8 bg-gradient-to-r from-surface via-surface/90 to-transparent p-8 md:grid-cols-2 md:p-14">
            <div>
              <h2 className="text-3xl font-semibold md:text-4xl">Intelligence with boundaries.</h2>
              <p className="mt-4 leading-relaxed text-muted">Each agent carries its own instructions and receives only the input you give it. You can always see what it was asked and what it returned.</p>
              <ul className="mt-6 space-y-3 text-sm text-muted">
                <li className="flex gap-3"><ScanSearch className="size-4 text-lime" aria-hidden /> Transparent inputs and outputs</li>
                <li className="flex gap-3"><GitBranch className="size-4 text-lime" aria-hidden /> Clear hand-offs between agents</li>
              </ul>
            </div>
          </div>
        </div>
      </Section>
      <FinalCta />
    </>
  );
}
