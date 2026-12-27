import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { EcosystemMap } from "@/components/site/ecosystem-map";
import { FinalCta } from "@/components/site/final-cta";
import { Reveal } from "@/components/site/reveal";
import { PageHero, Section, SectionHeading } from "@/components/site/section";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "Ecosystem", description: "How Intelligence, Agents, Finance, Infrastructure, and Applications connect in OBSID." };

const journeys = [
  { t: "From a question to a plan", steps: ["Ask the Assistant", "Hand to Relay", "Tasks in Workspace"] },
  { t: "From a document to decisions", steps: ["Write in Workspace", "Summarise with Lumen", "Next steps as tasks"] },
  { t: "From curiosity to clarity", steps: ["Explore asset classes", "Review your allocation", "Ask Ledger to explain"] },
];

export default function EcosystemPage() {
  return (
    <>
      <PageHero scene="ring" eyebrow="Ecosystem" title="Everything Connected. Nothing Isolated." text="Intelligence, agents, finance, and infrastructure around one core. Each part is useful on its own and more useful together.">
        <ButtonLink href="/dashboard">Enter the dashboard <ArrowRight className="size-4" /></ButtonLink>
      </PageHero>
      <Section divider><EcosystemMap /></Section>
      <Section divider>
        <SectionHeading eyebrow="Journeys" title="How work flows through the network." />
        <div className="mt-12 grid gap-4 lg:grid-cols-3">
          {journeys.map((j, i) => (
            <Reveal key={j.t} delay={i * 0.06}>
              <div className="card h-full p-6">
                <h3 className="font-semibold">{j.t}</h3>
                <ol className="mt-5 space-y-3">
                  {j.steps.map((s, k) => (
                    <li key={s} className="flex items-center gap-3 text-sm text-muted">
                      <span className="grid size-6 place-items-center rounded-full border border-lime/40 text-xs text-lime">{k + 1}</span>{s}
                    </li>
                  ))}
                </ol>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>
      <FinalCta />
    </>
  );
}
