"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, Bookmark, Check, Moon, Sun } from "lucide-react";
import { categories, pairs, type Pair } from "@/lib/data";
import { readLearning } from "@/lib/learning";
export function useBookmarks() {
  const [saved, setSaved] = useState<string[]>([]);
  useEffect(() => {
    const load = () => { try { const value: unknown = JSON.parse(localStorage.getItem("lexipair-saved") || "[]"); setSaved(Array.isArray(value) ? value.filter((x): x is string => typeof x === "string" && pairs.some(p => p.slug === x)) : []); } catch { setSaved([]); } };
    load(); window.addEventListener("lexipair-saved",load); window.addEventListener("storage",load);
    return () => { window.removeEventListener("lexipair-saved",load); window.removeEventListener("storage",load); };
  },[]);
  function toggle(slug:string) {
    const next = saved.includes(slug) ? saved.filter(x => x !== slug) : [...saved,slug];
    try { localStorage.setItem("lexipair-saved",JSON.stringify(next)); } catch { alert("Penyimpanan browser tidak tersedia. Bookmark belum dapat disimpan."); return; }
    setSaved(next); window.dispatchEvent(new Event("lexipair-saved"));
  }
  return { saved, toggle };
}
export function Header({active="catalog"}:{active?:string}) {
  const [dark,setDark] = useState(false);
  useEffect(() => {
    const sync=()=>setDark(document.documentElement.dataset.theme==="dark");
    sync();
    window.addEventListener("lexipair-theme-change",sync);
    window.addEventListener("storage",sync);
    return () => {window.removeEventListener("lexipair-theme-change",sync);window.removeEventListener("storage",sync);};
  },[]);
  function theme(next:boolean) { setDark(next); document.documentElement.dataset.theme = next ? "dark":"light"; try {localStorage.setItem("lexipair-theme",next?"dark":"light");} catch {} window.dispatchEvent(new Event("lexipair-theme-change")); }
  return <header className="header"><div className="header-inner">
    <Link href="/" className="brand" aria-label="LexiPair beranda"><span className="brand-icon">l<span>p</span></span>Lexi<span>Pair</span><span className="beta">BETA</span></Link>
    <nav aria-label="Navigasi utama"><a href="/?view=all" className={active==="catalog"?"active":""}>Eksplorasi</a><a href="/?view=saved" className={active==="saved"?"active":""}>Koleksi saya</a><a href="/belajar" className={active==="learn"?"active":""}>Modul Belajar</a><a href="/#tentang">Tentang</a></nav>
    <div className="header-actions"><div className="theme-switch" role="group" aria-label="Tema tampilan"><button onClick={()=>theme(false)} aria-label="Aktifkan tema terang" aria-pressed={!dark}><Sun size={16}/><span>Light</span></button><button onClick={()=>theme(true)} aria-label="Aktifkan tema gelap" aria-pressed={dark}><Moon size={16}/><span>Dark</span></button></div><a className="github-link" href="https://github.com/SurrrrYA/LexiPair" target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={15}/></a></div>
  </div></header>;
}
export function Footer() { return <footer id="tentang"><div><Link href="/" className="footer-brand">Lexi<span>Pair</span><span className="footer-dot">✳</span></Link><p>Istilah teknis, tanpa bikin pusing.<br/>Dibuat untuk kamu yang selalu ingin tahu.</p></div><div className="footer-right"><p>{pairs.length} pasangan. {categories.length} kategori. Banyak momen “oh, begitu!”</p><span>Belajar sedikit, paham lebih banyak. © {new Date().getFullYear()} LexiPair</span></div></footer>; }
export function SaveButton({pair,saved,toggle,full=false}:{pair:Pair;saved:string[];toggle:(slug:string)=>void;full?:boolean}) {
  const on = saved.includes(pair.slug);
  return <button className={`${full?"secondary-button":"save-button"} ${on?"is-saved":""}`} onClick={()=>toggle(pair.slug)} aria-label={`${on?"Hapus bookmark":"Simpan"} ${pair.a} vs ${pair.b}`} aria-pressed={on}><Bookmark size={17} fill={on?"currentColor":"none"}/>{full && (on?"Tersimpan":"Simpan istilah")}</button>;
}
export function CopyButton({text,label="Salin"}:{text:string;label?:string}) {
  const [status,setStatus] = useState("");
  useEffect(()=>{if(status){const id=setTimeout(()=>setStatus(""),2200);return ()=>clearTimeout(id);}},[status]);
  return <button className="copy-button" onClick={async()=>{try {await navigator.clipboard.writeText(text);setStatus("Tersalin");}catch{setStatus("Gagal menyalin");}}}>{status==="Tersalin"&&<Check size={13}/>}<span aria-live="polite">{status||label}</span></button>;
}
export function download(items:Pair[],format:"md"|"json") {
  const notes=readLearning().notes;
  const content = format==="json" ? JSON.stringify(items,null,2) : `# LexiPair — Cheatsheet\n\n${items.map(p=>`## ${p.a} vs. ${p.b}\n\n### ${p.a}\n${p.defA}\n\n**Kapan dipakai:** ${p.useA}\n\n\`\`\`\n${p.codeA}\n\`\`\`\n\n### ${p.b}\n${p.defB}\n\n**Kapan dipakai:** ${p.useB}\n\n\`\`\`\n${p.codeB}\n\`\`\`\n\nReferensi: ${p.source}\n${notes[p.slug] ? `\n**Catatan pribadi:** ${notes[p.slug]}\n` : ""}`).join("\n---\n\n")}`;
  const url=URL.createObjectURL(new Blob([content],{type:format==="json"?"application/json;charset=utf-8":"text/markdown;charset=utf-8"}));
  const a=document.createElement("a");a.href=url;a.download=`lexipair-cheatsheet.${format}`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
