"use client";
import { Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { EmptyState } from "@/components/ui/empty-state";
import { docSections } from "@/lib/data/docs";
import { cn } from "@/lib/utils";

const text = (s: (typeof docSections)[number]) => `${s.title} ${s.body.map((b) => (Array.isArray(b.content) ? b.content.join(" ") : b.content)).join(" ")}`.toLowerCase();

export function DocsBrowser() {
  const [q, setQ] = useState("");
  const [active, setActive] = useState(docSections[0].id);
  const list = useMemo(() => docSections.filter((s) => !q.trim() || text(s).includes(q.trim().toLowerCase())), [q]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (vis) setActive(vis.target.id);
      },
      { rootMargin: "-80px 0px -65% 0px" },
    );
    list.forEach((s) => { const el = document.getElementById(s.id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [list]);

  return (
    <div className="grid gap-10 lg:grid-cols-[220px_1fr]">
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <label className="relative block">
          <span className="sr-only">Search documentation</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-subtle" aria-hidden />
          <input className="input pl-10" placeholder="Search docs" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <nav aria-label="Documentation sections" className="mt-5 hidden lg:block">
          <ul className="space-y-0.5 border-l border-line">
            {list.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} aria-current={active === s.id ? "true" : undefined}
                  className={cn("-ml-px block border-l py-1.5 pl-4 text-sm transition-colors", active === s.id ? "border-lime text-fg" : "border-transparent text-muted hover:text-fg")}>
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
      <div className="min-w-0 space-y-14">
        {list.length === 0 && <EmptyState icon={Search} title="Nothing found" text={`No documentation matches “${q}”.`} />}
        {list.map((s) => (
          <section key={s.id} id={s.id} className="scroll-mt-24">
            <h2 className="text-2xl font-semibold">{s.title}</h2>
            <div className="mt-5 space-y-4 text-muted">
              {s.body.map((b, i) =>
                b.type === "code" ? (
                  <pre key={i} className="overflow-x-auto rounded-xl border border-line bg-ink p-4 text-sm text-fg"><code>{b.content as string}</code></pre>
                ) : b.type === "list" ? (
                  <ul key={i} className="space-y-2.5">
                    {(b.content as string[]).map((li) => <li key={li} className="flex gap-3 leading-relaxed"><span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-lime" aria-hidden />{li}</li>)}
                  </ul>
                ) : (
                  <p key={i} className="leading-relaxed">{b.content as string}</p>
                ),
              )}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
