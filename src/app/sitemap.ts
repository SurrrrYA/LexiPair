import type { MetadataRoute } from "next";
import { pairs } from "@/lib/data";

const base = process.env.NEXT_PUBLIC_SITE_URL || "https://lexipair.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: base, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/belajar`, changeFrequency: "weekly", priority: 0.8 },
    ...pairs.map(pair => ({ url: `${base}/terms/${pair.slug}`, changeFrequency: "monthly" as const, priority: 0.7 })),
  ];
}
