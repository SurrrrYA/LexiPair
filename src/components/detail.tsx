"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight, ExternalLink, Share2 } from "lucide-react";
import { categories,pairs,type Pair } from "@/lib/data";
import { CopyButton,Footer,Header,SaveButton,useBookmarks } from "./shared";
import { Playground } from "./playground";
export function Detail({pair}:{pair:Pair}){
  const {saved,toggle}=useBookmarks();const [format,setFormat]=useState("camelCase");const [message,setMessage]=useState("");
  const category=categories.find(c=>c.id===pair.category)!;
  const related=pairs.filter(p=>p.category===pair.category&&p.slug!==pair.slug).slice(0,3);
  function name(value:string){const words=value.toLowerCase().split(/\s+/);return format==="snake_case"?words.join("_"):format==="kebab-case"?words.join("-"):words.map((w,i)=>i?w[0].toUpperCase()+w.slice(1):w).join("");}
  return <><Header/><main id="main" className="detail-page"><Link href="/" className="back-link"><ArrowLeft size={16}/> Kembali ke eksplorasi</Link><div className="detail-heading"><span className={`category-tag ${category.color}`}>{category.icon} {category.name}</span><h1>{pair.a} <span>vs.</span> {pair.b}</h1><p>Dua istilah, dua peran. Kenali perbedaannya dan gunakan dengan tepat.</p><div className="detail-actions"><SaveButton pair={pair} saved={saved} toggle={toggle} full/><button className="secondary-button" onClick={async()=>{try{await navigator.clipboard.writeText(window.location.href);setMessage("Tautan berhasil disalin.");}catch{setMessage("Tidak dapat menyalin. Salin URL melalui bilah alamat browser.");}}}><Share2 size={15}/> Bagikan</button><span className="share-message" role="status">{message}</span></div></div>
    <div className="comparison-grid">{(["a","b"] as const).map((side,i)=><article className={`comparison-panel panel-${side}`} key={side}><div className="comparison-index">0{i+1} / {side==="a"?"SISI PERTAMA":"SISI KEDUA"}</div><h2>{side==="a"?pair.a:pair.b}</h2><p className="definition">{side==="a"?pair.defA:pair.defB}</p><h3>Kapan digunakan?</h3><p>{side==="a"?pair.useA:pair.useB}</p><div className="code-heading"><span>CONTOH KODE</span><CopyButton text={side==="a"?pair.codeA:pair.codeB}/></div><pre><code>{side==="a"?pair.codeA:pair.codeB}</code></pre></article>)}</div>
    {pair.demo&&<Playground pair={pair}/>}
    <section className="terminology"><div><h2>Nama yang konsisten, kode yang rapi.</h2><p>Salin istilah dalam format penamaan yang kamu gunakan.</p></div><select aria-label="Format penamaan" value={format} onChange={e=>setFormat(e.target.value)}><option>camelCase</option><option>snake_case</option><option>kebab-case</option></select><div className="naming-values">{[pair.a,pair.b].map(n=><div key={n}><code>{name(n)}</code><CopyButton text={name(n)}/></div>)}</div></section>
    <div className="reference"><span>Pelajari lebih lanjut melalui dokumentasi kategori ini.</span><a href={pair.source} target="_blank" rel="noreferrer">Buka referensi <ExternalLink size={14}/></a></div>
    <section className="related"><span className="eyebrow">LANJUTKAN RASA PENASARANMU</span><h2>Masih satu dunia</h2><div>{related.map(p=><Link href={`/terms/${p.slug}`} key={p.slug}><span>{p.a} <i>vs.</i> {p.b}</span><ArrowRight size={18}/></Link>)}</div></section>
  </main><Footer/></>;
}
