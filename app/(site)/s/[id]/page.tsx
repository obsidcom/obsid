import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { RichText } from "@/components/ui/rich-text";
import { shareStore } from "@/lib/services/share";

export const dynamic = "force-dynamic";

const plain = (md: string) => md.replace(/[#*_`>]/g, "").replace(/\s+/g, " ").trim();

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const item = await shareStore.get(id);
  if (!item) return { title: "Shared answer", robots: { index: false, follow: false } };
  const description = plain(item.text).slice(0, 160);
  return {
    title: item.title,
    description,
    robots: { index: false, follow: false },
    openGraph: { type: "article", title: item.title, description, images: [{ url: "/og/home.jpg", width: 1200, height: 630, alt: item.title }] },
    twitter: { card: "summary_large_image", title: item.title, description, images: [{ url: "/og/home.jpg", width: 1200, height: 630, alt: item.title }] },
  };
}

/** Read-only page for an answer someone chose to share from OBSID. */
export default async function SharedPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const item = await shareStore.get(id);
  if (!item) notFound();
  const date = new Date(item.createdAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  return (
    <article className="container-x max-w-3xl pb-20 pt-14 md:pt-20">
      <p className="eyebrow">Shared from OBSID</p>
      <h1 className="mt-4 text-3xl font-semibold leading-tight md:text-4xl">{item.title}</h1>
      <div className="mt-5 flex flex-wrap items-center gap-2 border-b border-line pb-6 text-sm text-subtle">
        <span>{item.source}</span><span aria-hidden>·</span><span>{date}</span>
        <Badge tone={item.mode === "live" ? "lime" : "info"} className="ml-1">{item.mode === "live" ? "Written by AI" : "Simulated (no AI provider connected)"}</Badge>
      </div>
      <div className="card mt-8 p-6 sm:p-8">
        <RichText text={item.text} className="text-[1rem] leading-relaxed text-fg/90" />
      </div>
      <p className="mt-5 text-xs text-subtle">A read-only copy shared by an OBSID user. AI output can be wrong, so check anything important. Information only, not financial advice.</p>
      <div className="mt-10 flex flex-col items-start gap-4 rounded-2xl border border-line p-6 sm:flex-row sm:items-center sm:justify-between">
        <div><p className="font-medium">Get answers like this</p><p className="mt-1 text-sm text-muted">Ask the OBSID Assistant, run agents, and plan your day in one place.</p></div>
        <ButtonLink href="/dashboard/assistant">Open OBSID <ArrowRight className="size-4" /></ButtonLink>
      </div>
    </article>
  );
}
