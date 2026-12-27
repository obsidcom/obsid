import type { MetadataRoute } from "next";
import { insights } from "@/lib/data/insights";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/about", "/intelligence", "/agents", "/finance", "/infrastructure", "/ecosystem", "/insights", "/docs", "/privacy", "/terms"];
  return [
    ...pages.map((p) => ({ url: `${site.url}${p}`, changeFrequency: "monthly" as const })),
    ...insights.map((i) => ({ url: `${site.url}/insights/${i.slug}`, changeFrequency: "yearly" as const })),
  ];
}
