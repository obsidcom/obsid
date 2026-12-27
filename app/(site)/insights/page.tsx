import type { Metadata } from "next";
import { InsightsGrid } from "@/components/site/insights-grid";
import { PageHero, Section } from "@/components/site/section";

export const metadata: Metadata = { title: "Insights", description: "Perspectives from OBSID on AI developments, technology, the ecosystem, and ideas." };

export default function InsightsPage() {
  return (
    <>
      <PageHero eyebrow="Insights" title="Perspectives for What’s Next." text="Essays and ideas from the OBSID team. These are our own perspectives, not news reports." />
      <Section divider className="pt-12 md:pt-16"><InsightsGrid filters /></Section>
    </>
  );
}
