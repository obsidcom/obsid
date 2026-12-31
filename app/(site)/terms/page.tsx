import type { Metadata } from "next";
import { PageHero, Section } from "@/components/site/section";

export const metadata: Metadata = { title: "Terms of Service", description: "Terms for using the OBSID preview." };

export default function TermsPage() {
  return (
    <>
      <PageHero eyebrow="Legal" title="Terms of Service" text="Placeholder terms for the preview release. These should be reviewed by legal counsel before a public launch." />
      <Section divider className="pt-12">
        <div className="max-w-3xl space-y-8 leading-relaxed text-muted">
          <div><h2 className="text-xl font-semibold text-fg">Preview software</h2><p className="mt-3">OBSID is provided as an early preview. Features may change. Anything that is not a live result, such as a simulated reply when no AI provider is connected, is labelled.</p></div>
          <div><h2 className="text-xl font-semibold text-fg">No financial advice</h2><p className="mt-3">Finance features are educational. Nothing on OBSID is investment, legal, or tax advice. Market data is provided by Finnhub and may be delayed.</p></div>
          <div><h2 className="text-xl font-semibold text-fg">AI output</h2><p className="mt-3">AI-generated responses can be inaccurate. Review important output before relying on it.</p></div>
          <div><h2 className="text-xl font-semibold text-fg">Acceptable use</h2><p className="mt-3">Do not use OBSID to break the law, harm others, or attempt to access systems without authorisation.</p></div>
        </div>
      </Section>
    </>
  );
}
