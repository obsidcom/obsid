import type { Metadata } from "next";
import { ArrowRight, Bot, History, Pause, PenLine, Sparkles, Users, Workflow, Zap } from "lucide-react";
import { AgentConsole } from "@/components/site/agent-console";
import { AgentShowcase } from "@/components/site/agent-showcase";
import { FinalCta } from "@/components/site/final-cta";
import { FeatureGrid, PageHero, Section, SectionHeading } from "@/components/site/section";
import { ButtonLink } from "@/components/ui/button";

const shareTitle = "OBSID AI Agents — Answers, written live.";
const shareText = "Run an agent on a real request and watch the answer arrive, word by word.";
const shareImage = { url: "/og/agents.jpg", width: 1200, height: 630, alt: shareTitle, type: "image/jpeg" };
export const metadata: Metadata = {
  title: "AI Agents",
  description: "Intelligent agents designed to assist, interact, automate, and operate across connected digital environments.",
  openGraph: { type: "website", siteName: "OBSID", title: shareTitle, description: shareText, images: [shareImage] },
  twitter: { card: "summary_large_image", site: "@obsidrun", creator: "@obsidrun", title: shareTitle, description: shareText, images: [shareImage] },
};

export default function AgentsPage() {
  return (
    <>
      <PageHero scene="streams" eyebrow="AI Agents" title="Intelligence That Moves With Purpose." text="Explore intelligent agents designed to assist, interact, automate, and operate across connected digital environments.">
        <ButtonLink href="/dashboard/agents">Open Agent Studio <ArrowRight className="size-4" /></ButtonLink>
        <ButtonLink href="/dashboard/agents?new=1" variant="secondary">Create an agent</ButtonLink>
      </PageHero>
      <Section divider>
        <FeatureGrid columns={3} features={[
          { icon: Sparkles, title: "AI assistants", text: "Conversational helpers for questions, drafting, and everyday thinking." },
          { icon: Workflow, title: "Autonomous workflows", text: "Agents that turn a goal into ordered, checkable steps." },
          { icon: Zap, title: "Task automation", text: "Repeatable work handled the same careful way every time." },
          { icon: Users, title: "Agent collaboration", text: "Specialised agents that hand work to one another." },
          { icon: Bot, title: "Intelligent interactions", text: "Agents that ask for missing details instead of guessing." },
          { icon: History, title: "Execution history", text: "Every run is recorded with its input, output, and whether it was live." },
        ]} />
      </Section>
      <Section divider>
        <SectionHeading eyebrow="In action" title="See how an agent works." text="Pick an agent and run it on a real request. The answer is written live." />
        <div className="mt-10"><AgentConsole /></div>
      </Section>
      <Section divider>
        <SectionHeading eyebrow="Showcase" title="Meet the starter agents." text="Select an agent to see what it does. Each one can be run, paused, and customised in the Agent Studio." />
        <div className="mt-10"><AgentShowcase /></div>
      </Section>
      <Section divider>
        <SectionHeading eyebrow="Control" title="Autonomy you can see." />
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {[
            { icon: PenLine, t: "Start as a draft", d: "New agents begin as drafts. Define their purpose and instructions first." },
            { icon: Pause, t: "Run and pause", d: "Agents run only when you start them. Pause one and it stops accepting runs." },
            { icon: History, t: "Review everything", d: "Each execution is logged and labelled live or simulated." },
          ].map((x) => (
            <div key={x.t} className="card p-6"><x.icon className="size-5 text-lime" aria-hidden /><h3 className="mt-4 font-semibold">{x.t}</h3><p className="mt-2 text-sm text-muted">{x.d}</p></div>
          ))}
        </div>
      </Section>
      <FinalCta />
    </>
  );
}
