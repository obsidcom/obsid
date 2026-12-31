import type { Metadata } from "next";
import { ArrowRight, Brain, Layers, MessagesSquare, Radar, ShieldAlert, Sparkles } from "lucide-react";
import { FinalCta } from "@/components/site/final-cta";
import { FinanceExperience } from "@/components/site/finance-experience";
import { Reveal } from "@/components/site/reveal";
import { FeatureGrid, PageHero, Section, SectionHeading } from "@/components/site/section";
import { ButtonLink } from "@/components/ui/button";
import { assetClasses } from "@/lib/data/content";

export const metadata: Metadata = { title: "Finance", description: "Intelligent, calm financial tools: AI insights, portfolio overview, and asset discovery. Educational, not advice." };

export default function FinancePage() {
  return (
    <>
      <PageHero scene="waves" eyebrow="AI Finance" title="A Smarter Perspective on Finance." text="Bringing intelligent technology into digital finance through intuitive experiences, intelligent insights, and connected financial tools.">
        <ButtonLink href="/dashboard/finance">Open Finance Intelligence <ArrowRight className="size-4" /></ButtonLink>
      </PageHero>
      <Section divider>
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <FeatureGrid columns={2} features={[
            { icon: Sparkles, title: "AI-powered insights", text: "Observations about concentration and balance, in plain language." },
            { icon: Brain, title: "Financial intelligence", text: "Concepts explained without jargon or pressure." },
            { icon: Layers, title: "Portfolio overview", text: "Your own entries, at a glance. Calm, not noisy." },
            { icon: MessagesSquare, title: "Smart assistance", text: "Ask the assistant to explain trade-offs." },
          ]} />
          <Reveal delay={0.1}><FinanceExperience /></Reveal>
        </div>
      </Section>
      <Section divider>
        <SectionHeading eyebrow="Market discovery" title="Understand what you're looking at." text="A qualitative guide to major asset classes and their typical risks. No predictions." />
        <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {assetClasses.map((a) => (
            <div key={a.key} className="card p-6">
              <div className="flex items-center justify-between gap-3">
                <Radar className="size-5 text-lime" aria-hidden />
                <span className="text-xs text-subtle">Risk: <span className="text-fg">{a.risk}</span></span>
              </div>
              <h3 className="mt-4 font-semibold">{a.name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{a.description}</p>
            </div>
          ))}
        </div>
      </Section>
      <Section divider>
        <div className="card flex flex-col gap-4 p-7 md:flex-row md:items-start">
          <ShieldAlert className="size-6 shrink-0 text-warn" aria-hidden />
          <div>
            <h2 className="text-lg font-semibold">Our commitment on financial information</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">Market prices come live from Finnhub, with the source and fetch time shown next to them. OBSID never makes performance claims or projects returns. Insights are educational and are not personalised investment advice. Consult a licensed professional before making financial decisions.</p>
          </div>
        </div>
      </Section>
      <FinalCta />
    </>
  );
}
