import type { Metadata } from "next";
import { DocsBrowser } from "@/components/site/docs-browser";
import { PageHero, Section } from "@/components/site/section";

export const metadata: Metadata = { title: "Documentation", description: "How OBSID is built: configuration, architecture, API routes, and integration points." };

export default function DocsPage() {
  return (
    <>
      <PageHero eyebrow="Documentation" title="Build with OBSID." text="Architecture, configuration, and integration points, plus an honest list of what is live and what falls back when a service isn’t configured." />
      <Section divider className="pt-12 md:pt-16"><DocsBrowser /></Section>
    </>
  );
}
