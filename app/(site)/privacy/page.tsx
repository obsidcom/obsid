import type { Metadata } from "next";
import { PageHero, Section } from "@/components/site/section";

export const metadata: Metadata = { title: "Privacy Policy", description: "How OBSID handles your data during the preview." };

const items: { title: string; text: string }[] = [
  {
    title: "Data stored in your browser",
    text: "Your conversations, agents, tasks, projects, documents, finance entries, watchlist, and preferences are saved in your browser's local storage. Clearing your browser data, or using Settings → Reset demo data, removes them from this device.",
  },
  {
    title: "Optional accounts",
    text: "If you create an account, sign-in is handled by Supabase Auth: your password is sent to Supabase over an encrypted connection and stored there as a hash, never by OBSID itself. While you are signed in, your workspace is also synced to your own row in our Supabase database, protected so that only your account can read or change it. Signing out clears the workspace from that device.",
  },
  {
    title: "AI requests",
    text: "When you send a message, run an agent, or summarise a document, that text is sent from our server to the configured AI provider (currently Google Gemini) to generate the reply. It is sent only when you ask for a response. If no AI provider is configured, a simulated provider answers on our server instead, and its replies are labelled \"Simulated\".",
  },
  {
    title: "Market data",
    text: "To show quotes, the ticker symbols you follow, or mention to the Assistant, are sent from our server to Finnhub. Your portfolio entries and amounts are never sent to any market data provider.",
  },
  {
    title: "Abuse protection",
    text: "To keep the service available, we count AI and market data requests per IP address for a short time window, using Upstash Redis. These counters expire automatically and are not used for anything else.",
  },
  {
    title: "API keys",
    text: "Keys for AI and data services are kept on our server and are never sent to your browser.",
  },
  {
    title: "Contact",
    text: "Follow @obsidrun on X for updates. Formal contact channels will be published when the platform launches.",
  },
];

export default function PrivacyPage() {
  return (
    <>
      <PageHero eyebrow="Legal" title="Privacy Policy" text="A plain-language summary of how this preview handles data. It should be reviewed by legal counsel before a public launch." />
      <Section divider className="pt-12">
        <div className="max-w-3xl space-y-8 leading-relaxed text-muted">
          {items.map((it) => (
            <div key={it.title}><h2 className="text-xl font-semibold text-fg">{it.title}</h2><p className="mt-3">{it.text}</p></div>
          ))}
        </div>
      </Section>
    </>
  );
}
