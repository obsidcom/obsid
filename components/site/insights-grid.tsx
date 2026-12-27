"use client";
import { ArrowUpRight, Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { EmptyState } from "@/components/ui/empty-state";
import { Tabs } from "@/components/ui/tabs";
import { insightCategories, insights, type InsightCategory } from "@/lib/data/insights";

type Filter = "All" | InsightCategory;

export function InsightsGrid({ limit, filters = false, exclude }: { limit?: number; filters?: boolean; exclude?: string }) {
  const [cat, setCat] = useState<Filter>("All");
  const [q, setQ] = useState("");
  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    const r = insights.filter((i) => i.slug !== exclude && (cat === "All" || i.category === cat) && (!term || `${i.title} ${i.excerpt}`.toLowerCase().includes(term)));
    return limit ? r.slice(0, limit) : r;
  }, [cat, q, limit, exclude]);

  return (
    <div>
      {filters && (
        <div className="mb-8 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <Tabs<Filter> className="w-fit max-w-full" value={cat} onChange={setCat} tabs={[{ value: "All", label: "All" }, ...insightCategories.map((c) => ({ value: c, label: c }))]} />
          <label className="relative block md:w-72">
            <span className="sr-only">Search insights</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-subtle" aria-hidden />
            <input className="input pl-10" placeholder="Search insights" value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
        </div>
      )}
      {list.length === 0 ? (
        <EmptyState icon={Search} title="No matching insights" text="Try a different search term or category." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {list.map((i) => (
            <Link key={i.slug} href={`/insights/${i.slug}`} className="card card-hover group flex flex-col p-6">
              <span className="text-xs font-medium uppercase tracking-[0.14em] text-lime">{i.category}</span>
              <h3 className="mt-4 text-xl font-semibold leading-snug">{i.title}</h3>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">{i.excerpt}</p>
              <span className="mt-6 inline-flex items-center gap-1.5 text-sm text-fg">
                Read perspective <ArrowUpRight className="size-4 text-lime transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
