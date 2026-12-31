import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { InsightsGrid } from "@/components/site/insights-grid";
import { Section } from "@/components/site/section";
import { insights } from "@/lib/data/insights";

export function generateStaticParams() {
  return insights.map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const item = insights.find((i) => i.slug === slug);
  if (!item) return {};
  return { title: item.title, description: item.excerpt, openGraph: { type: "article", title: item.title, description: item.excerpt, images: [{ url: "/og/home.jpg", width: 1200, height: 630, alt: item.title }] } };
}

export default async function InsightPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = insights.find((i) => i.slug === slug);
  if (!item) notFound();
  return (
    <>
      <article className="container-x max-w-3xl pb-16 pt-14 md:pt-20">
        <Link href="/insights" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg"><ArrowLeft className="size-4" /> All insights</Link>
        <p className="eyebrow mt-10">{item.category}</p>
        <h1 className="mt-4 text-4xl font-semibold leading-tight md:text-5xl">{item.title}</h1>
        <p className="mt-5 text-lg text-muted">{item.excerpt}</p>
        <p className="mt-6 border-b border-line pb-8 text-sm text-subtle">OBSID perspective · {item.readMinutes} min read</p>
        <div className="mt-10 space-y-6 text-[1.05rem] leading-[1.8] text-fg/90">
          {item.body.map((p, i) => <p key={i}>{p}</p>)}
        </div>
      </article>
      <Section divider>
        <h2 className="mb-8 text-2xl font-semibold">Keep reading</h2>
        <InsightsGrid limit={3} exclude={item.slug} />
      </Section>
    </>
  );
}
