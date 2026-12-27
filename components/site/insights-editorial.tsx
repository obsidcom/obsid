import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { insights } from "@/lib/data/insights";
import { RevealGroup, RevealItem } from "./reveal";

/** A quiet constellation used as the featured article's artwork. */
function Constellation() {
  const pts = [[40, 60], [110, 30], [170, 90], [240, 50], [300, 120], [210, 160], [130, 140], [70, 180], [280, 210], [180, 230]];
  const links = [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5], [5, 6], [6, 7], [5, 8], [5, 9], [6, 2], [4, 8]];
  return (
    <svg viewBox="0 0 340 260" className="absolute -right-6 -top-4 h-56 w-auto opacity-70 transition-opacity duration-500 group-hover:opacity-100 md:h-72" aria-hidden>
      {links.map(([a, b], i) => (
        <line key={i} x1={pts[a][0]} y1={pts[a][1]} x2={pts[b][0]} y2={pts[b][1]} stroke="#f5f5f5" strokeOpacity=".22" strokeWidth=".8" className={i % 3 === 0 ? "flow-line" : undefined} />
      ))}
      {pts.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i === 5 ? 4 : 2} fill={i === 5 ? "#f5f5f5" : "#a3a3a3"} className={i === 5 ? "pulse-soft" : undefined} />
      ))}
    </svg>
  );
}

export function InsightsEditorial() {
  const [featured, ...rest] = insights;
  return (
    <RevealGroup className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr] lg:gap-6">
      <RevealItem>
        <Link href={`/insights/${featured.slug}`} className="card card-hover group relative flex min-h-[360px] flex-col justify-end overflow-hidden p-7 md:min-h-[440px] md:p-10">
          <Constellation />
          <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/70 to-transparent" aria-hidden />
          <div className="relative">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-lime">Featured · {featured.category}</p>
            <h3 className="mt-4 max-w-lg font-display text-3xl font-medium leading-[1.1] tracking-[-0.03em] md:text-[2.5rem]">{featured.title}</h3>
            <p className="mt-4 max-w-md text-muted">{featured.excerpt}</p>
            <span className="mt-7 inline-flex items-center gap-1.5 text-sm font-medium">
              Read perspective <ArrowUpRight className="size-4 text-lime transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </span>
          </div>
        </Link>
      </RevealItem>
      <RevealItem>
        <ul className="flex h-full flex-col divide-y divide-line border-y border-line">
          {rest.slice(0, 3).map((i) => (
            <li key={i.slug} className="flex-1">
              <Link href={`/insights/${i.slug}`} className="group flex h-full flex-col justify-center gap-2 py-6 md:px-2">
                <span className="text-[0.7rem] font-medium uppercase tracking-[0.18em] text-subtle transition-colors group-hover:text-lime">{i.category}</span>
                <span className="flex items-start justify-between gap-4">
                  <span className="font-display text-xl leading-snug tracking-tight transition-colors group-hover:text-lime-soft">{i.title}</span>
                  <ArrowUpRight className="mt-1 size-4 shrink-0 text-subtle transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-lime" aria-hidden />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </RevealItem>
    </RevealGroup>
  );
}
