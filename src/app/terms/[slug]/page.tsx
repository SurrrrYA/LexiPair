import { pairs } from "@/lib/data";
import { Detail } from "@/components/detail";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
export function generateStaticParams() { return pairs.map(pair => ({ slug: pair.slug })); }
export async function generateMetadata({ params }: { params: Promise<{slug:string}> }): Promise<Metadata> {
  const {slug} = await params; const pair = pairs.find(p => p.slug === slug);
  if (!pair) return {};
  const title = `${pair.a} vs. ${pair.b}`;
  const description = `${pair.defA} ${pair.defB}`;
  return {title, description, openGraph: {title: `${title} | LexiPair`, description, type: "article"}};
}
export default async function TermPage({params}: {params: Promise<{slug:string}>}) {
  const {slug} = await params; const pair = pairs.find(p => p.slug === slug);
  if (!pair) notFound();
  return <Detail pair={pair}/>;
}
