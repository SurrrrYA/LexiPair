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
  return {title, description, alternates: {canonical: `/terms/${slug}`}, openGraph: {title: `${title} | LexiPair`, description, type: "article"}};
}
export default async function TermPage({params}: {params: Promise<{slug:string}>}) {
  const {slug} = await params; const pair = pairs.find(p => p.slug === slug);
  if (!pair) notFound();
  const jsonLd = {"@context":"https://schema.org","@type":"DefinedTermSet","name":`${pair.a} vs ${pair.b} — LexiPair`,"description":`${pair.defA} ${pair.defB}`,"inDefinedTermSet":{"@type":"DefinedTermSet","name":"LexiPair"},"hasDefinedTerm":[{"@type":"DefinedTerm","name":pair.a,"description":pair.defA},{"@type":"DefinedTerm","name":pair.b,"description":pair.defB}]};
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(jsonLd)}}/><Detail pair={pair}/></>;
}
