import type { Metadata } from "next";
import { PageHero, Section } from "@/components/site/section";

export const metadata: Metadata = { title: "Privacy Policy", description: "How OBSID handles your data during the preview." };

export default function PrivacyPage() {
  return (
    <>
      <PageHero eyebrow="Legal" title="Privacy Policy" text="A plain-language summary of how this preview handles data. This is placeholder text and should be reviewed by legal counsel before a public launch." />
      <Section divider className="pt-12">
        <div className="max-w-3xl space-y-8 leading-relaxed text-muted">
          <div><h2 className="text-xl font-semibold text-fg">Data stored in your browser</h2><p className="mt-3">Your demo profile, agents, tasks, documents, finance entries, and preferences are saved in your browser's local storage. They are not sent to a OBSID database. Clearing your browser data, or using Settings → Reset demo data, removes them.</p></div>
          <div><h2 className="text-xl font-semibold text-fg">AI requests</h2><p className="mt-3">During the preview, AI features use a simulated provider that runs on our server: your messages, agent inputs, and documents you summarise are processed by templates and are not sent to any third-party AI service. If a real AI provider is connected later, this policy will be updated before that happens.</p></div>
          <div><h2 className="text-xl font-semibold text-fg">Passwords</h2><p className="mt-3">Authentication is a demo during the preview. Passwords entered on the sign-in pages are only validated locally and are never transmitted or stored.</p></div>
          <div><h2 className="text-xl font-semibold text-fg">Contact</h2><p className="mt-3">Official contact channels will be published when the platform launches.</p></div>
        </div>
      </Section>
    </>
  );
}
