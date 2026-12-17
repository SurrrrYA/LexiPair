"use client";
import Link from "next/link";
import Fuse from "fuse.js";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, BookOpen, Bookmark, ChevronDown, Download, Grid2X2, List, Search, SlidersHorizontal, Sparkles, X } from "lucide-react";
import { categories,pairs } from "@/lib/data";
import { readStorage, useScrollMemory, writeStorage } from "@/lib/client-storage";
import { download,Footer,Header,SaveButton,useBookmarks } from "./shared";
const searcher=new Fuse(pairs,{keys:[{name:"a",weight:3},{name:"b",weight:3},{name:"aliases",weight:2},"tags","defA","defB"],threshold:.34,ignoreLocation:true});
const CATALOG_KEY="lexipair-catalog-v1";
type CatalogSnapshot={query:string;category:string;discipline:string;level:"all"|"Dasar"|"Menengah"|"Lanjut";demo:boolean;collection:boolean;sort:"featured"|"az";view:"grid"|"list"};
type LastTerm={slug:string;title:string};
const catalogDefaults:CatalogSnapshot={query:"",category:"all",discipline:"all",level:"all",demo:false,collection:false,sort:"featured",view:"grid"};
function loadCatalogSnapshot():CatalogSnapshot{
  const stored=readStorage<Partial<CatalogSnapshot>>(CATALOG_KEY,{});
  const categoryIds=categories.map(c=>c.id as string);
  const next:CatalogSnapshot={
    query:typeof stored.query==="string"?stored.query:catalogDefaults.query,
    category:categoryIds.includes(stored.category||"")?stored.category!:catalogDefaults.category,
    discipline:["all","Design","Frontend","Backend","Game"].includes(stored.discipline||"")?stored.discipline!:catalogDefaults.discipline,
    level:["all","Dasar","Menengah","Lanjut"].includes(stored.level||"")?stored.level!:catalogDefaults.level,
    demo:stored.demo===true,
    collection:stored.collection===true,
    sort:stored.sort==="az"?"az":"featured",
    view:stored.view==="list"?"list":"grid",
  };
  const params=new URLSearchParams(window.location.search);
  if(params.has("q")) next.query=params.get("q")||"";
  if(params.has("category")){const value=params.get("category")||"";next.category=categoryIds.includes(value)?value:"all";}
  if(params.has("discipline")){const value=params.get("discipline")||"";next.discipline=["all","Design","Frontend","Backend","Game"].includes(value)?value:"all";}
  if(params.has("level")){const value=params.get("level")||"";next.level=(value==="Dasar"||value==="Menengah"||value==="Lanjut")?value:"all";}
  if(params.has("demo")) next.demo=params.get("demo")==="1";
  if(params.has("sort")) next.sort=params.get("sort")==="az"?"az":"featured";
  if(params.has("layout")) next.view=params.get("layout")==="list"?"list":"grid";
  const viewParam=params.get("view");
  if(viewParam==="saved") next.collection=true;
  else if(viewParam==="all") next.collection=false;
  return next;
}
export function Catalog(){
  const [query,setQuery]=useState("");const [category,setCategory]=useState("all");const [discipline,setDiscipline]=useState("all");const [level,setLevel]=useState("all");const [demo,setDemo]=useState(false);const [view,setView]=useState<"grid"|"list">("grid");const [collection,setCollection]=useState(false);const [sort,setSort]=useState<"featured"|"az">("featured");const [exporting,setExporting]=useState(false);
  const [ready,setReady]=useState(false);const [lastTerm,setLastTerm]=useState<LastTerm|null>(null);
  const search=useRef<HTMLInputElement>(null);const {saved,toggle}=useBookmarks();
  useScrollMemory("/",ready);
  useEffect(()=>{
    const restored=loadCatalogSnapshot();
    setQuery(restored.query);setCategory(restored.category);setDiscipline(restored.discipline);setLevel(restored.level);setDemo(restored.demo);setCollection(restored.collection);setSort(restored.sort);setView(restored.view);
    const storedLast=readStorage<Partial<LastTerm>>("lexipair-last-term",{});
    if(typeof storedLast.slug==="string"&&typeof storedLast.title==="string"&&pairs.some(p=>p.slug===storedLast.slug)) setLastTerm({slug:storedLast.slug,title:storedLast.title});
    setReady(true);
  },[]);
  useEffect(()=>{
    if(!ready) return;
    const snapshot:CatalogSnapshot={query,category,discipline,level:level as CatalogSnapshot["level"],demo,collection,sort,view};
    writeStorage(CATALOG_KEY,snapshot);
    const params=new URLSearchParams();
    if(query) params.set("q",query);
    if(category!=="all") params.set("category",category);
    if(discipline!=="all") params.set("discipline",discipline);
    if(level!=="all") params.set("level",level);
    if(demo) params.set("demo","1");
    if(sort==="az") params.set("sort","az");
    if(view==="list") params.set("layout","list");
    if(collection) params.set("view","saved");
    const nextUrl=params.toString()?`/?${params.toString()}`:"/";
    if(`${window.location.pathname}${window.location.search}`!==nextUrl) window.history.replaceState(window.history.state,"",nextUrl);
  },[ready,query,category,discipline,level,demo,collection,sort,view]);
  useEffect(()=>{
    const key=(e:KeyboardEvent)=>{if((e.ctrlKey||e.metaKey)&&e.key==="k"){e.preventDefault();search.current?.focus();}if(e.key==="Escape"){setExporting(false);}};
    window.addEventListener("keydown",key);
    return ()=>window.removeEventListener("keydown",key);
  },[]);
  const results=useMemo(()=>{
    const q=query.trim().toLowerCase();
    const direct=q?pairs.filter(p=>[p.a,p.b,...p.aliases,...p.tags,p.defA,p.defB].join(" ").toLowerCase().includes(q)):[];
    const searched=q?searcher.search(query.trim()).map(r=>r.item):pairs;
    const merged=q?Array.from(new Set([...direct,...searched])):pairs;
    let found=merged.filter(p=>(category==="all"||p.category===category)&&(discipline==="all"||p.discipline.includes(discipline))&&(level==="all"||p.level===level)&&(!demo||p.demo)&&(!collection||saved.includes(p.slug)));
    if(sort==="az")found=[...found].sort((a,b)=>a.a.localeCompare(b.a));return found;
  },[query,category,discipline,level,demo,collection,saved,sort]);
  function showCollection(value:boolean){setCollection(value);}
  function clear(){setQuery("");setCategory("all");setDiscipline("all");setLevel("all");setDemo(false);}
  const filters=category!=="all"||discipline!=="all"||level!=="all"||demo||query;
  return <><Header active={collection?"saved":"catalog"}/><main id="main">
    <section className="hero"><div className="hero-copy"><div className="hero-kicker"><span className="live-dot"/> KAMUS VISUAL UNTUK PARA PEMBUAT</div><h1>Beda istilah.<br/>Jadi <span>lebih paham<svg viewBox="0 0 350 18" aria-hidden="true"><path d="M4 12 Q170 -3 346 10 M25 17 Q175 6 320 14"/></svg></span>.</h1><p>Dari <strong>Fade In</strong> sampai <strong>FIFO</strong>. Temukan perbedaan istilah<br className="desktop-break"/> teknis lewat penjelasan sederhana dan demo yang bisa kamu coba.</p><a href="#catalog" className="hero-cta">Mulai eksplorasi <ArrowDown size={16}/></a><div className="hero-stats"><span><b>{pairs.length}</b> pasangan istilah</span><i/><span><b>{categories.length}</b> kategori</span><i/><span className="free-label"><span/> Gratis & terbuka</span></div></div>
    <div className="hero-art" aria-label="Ilustrasi perbandingan Expand dan Collapse"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><span className="art-star star-one">✳</span><span className="art-star star-two">✧</span><div className="floating-tag tag-top"><span/> Belajar dengan melihat</div><div className="illustration-card illustration-back"><div className="illustration-label"><span className="green-dot"/> COLLAPSE <span>−</span></div><div className="mini-collapsed"><i/><span>Lebih ringkas.</span><b>+</b></div><div className="illustration-footer">Less is more.</div></div><div className="illustration-card illustration-front"><div className="illustration-label"><span className="purple-dot"/> EXPAND <span>↗</span></div><div className="mini-expanded"><div><i/><span>Ada lebih banyak di sini.</span><b>−</b></div><div className="skeleton-lines"><i/><i/><i/></div></div><div className="illustration-footer"><span className="purple-dot"/> Ruang untuk lebih banyak cerita.</div></div><div className="vs-bubble">vs.</div><div className="floating-tag tag-bottom"><Sparkles size={14}/> Oh, jadi ini bedanya!</div></div>
    </section>
    <div className="topic-strip"><span>SATU TEMPAT, BANYAK DISIPLIN</span><div>⌘ <span>Development</span></div><div>◈ <span>UI/UX Design</span></div><div>✳ <span>Motion Design</span></div><div>◇ <span>Game Development</span></div></div>
    <section id="catalog" className="catalog-section"><div className="catalog-heading"><div><span className="eyebrow">SEDIKIT EKSPLORASI, BANYAK PEMAHAMAN</span><h2>{collection?"Koleksi istilahmu":"Temukan pasangan istilahmu"}<span className="heading-dot">.</span></h2><p>{collection?"Referensi pilihanmu, tersimpan di browser ini.":"Hal-hal yang terdengar mirip, tapi punya cerita berbeda."}</p></div><button className={`secondary-button collection-button ${collection?"is-saved":""}`} onClick={()=>showCollection(!collection)}><Bookmark size={16}/>{collection?"Semua istilah":"Koleksi saya"}<span className="count">{saved.length}</span></button></div>
    {lastTerm&&<Link href={`/terms/${lastTerm.slug}`} className="continue-reading"><BookOpen size={15}/><span>Lanjutkan terakhir dibaca</span><strong>{lastTerm.title}</strong><ArrowRight size={15}/></Link>}
    <div className="search-row"><div className="search-field"><Search size={20}/><input ref={search} placeholder="Cari istilah, misalnya: fade, padding, atau async..." value={query} onChange={e=>setQuery(e.target.value)} aria-label="Cari pasangan istilah"/>{query?<button className="icon-button" onClick={()=>setQuery("")} aria-label="Hapus pencarian"><X size={16}/></button>:<kbd>Ctrl K</kbd>}</div><label className="discipline-select"><SlidersHorizontal size={16}/><select aria-label="Filter disiplin" value={discipline} onChange={e=>setDiscipline(e.target.value)}><option value="all">Semua disiplin</option><option>Design</option><option>Frontend</option><option>Backend</option><option>Game</option></select><select aria-label="Filter level" value={level} onChange={e=>setLevel(e.target.value)}><option value="all">Semua level</option><option value="Dasar">Dasar</option><option value="Menengah">Menengah</option><option value="Lanjut">Lanjut</option></select></label></div>
    <div className="catalog-layout"><aside className="sidebar"><div className="sidebar-title">KATEGORI <span>{String(categories.length).padStart(2, "0")}</span></div><button className={category==="all"?"category-button selected":"category-button"} onClick={()=>setCategory("all")}><span className="category-symbol">⊞</span><span>Semua istilah</span><small>{pairs.length}</small></button>{categories.map(c=><button key={c.id} className={`category-button ${category===c.id?"selected":""}`} onClick={()=>setCategory(c.id)} title={c.description}><span className={`category-symbol ${c.color}`}>{c.icon}</span><span>{c.name}</span><small>{pairs.filter(p=>p.category===c.id).length}</small></button>)}<div className="sidebar-divider"/><label className="demo-filter"><input type="checkbox" checked={demo} onChange={e=>setDemo(e.target.checked)}/><span>Hanya dengan demo</span><span className="live-dot"/></label><div className="sidebar-tip"><span>✦</span><h3>Bukan sekadar definisi.</h3><p>Coba playground interaktif dan lihat sendiri perbedaannya.</p><button onClick={()=>setDemo(true)}>Lihat yang interaktif <ArrowUpRight size={14}/></button></div></aside>
    <div className="results-area"><div className="results-toolbar"><p aria-live="polite"><b>{results.length}</b> pasangan istilah {filters&&<button className="clear-filter" onClick={clear}>Reset filter <X size={11}/></button>}</p><div className="result-controls"><select aria-label="Urutkan istilah" value={sort} onChange={e=>setSort(e.target.value as "featured"|"az")}><option value="featured">Pilihan untukmu</option><option value="az">Nama A–Z</option></select><div className="view-toggle"><button className={view==="grid"?"selected":""} onClick={()=>setView("grid")} aria-label="Tampilan grid" aria-pressed={view==="grid"}><Grid2X2 size={16}/></button><button className={view==="list"?"selected":""} onClick={()=>setView("list")} aria-label="Tampilan list" aria-pressed={view==="list"}><List size={17}/></button></div></div></div>
    <p className="catalog-help">Setiap pasangan dilengkapi contoh kasus, penjelasan kode, dan catatan kesalahan umum.</p>
    <div className={`term-grid ${view==="list"?"list-view":""}`}>{results.map(p=>{const c=categories.find(c=>c.id===p.category)!;return <article className="term-card" key={p.slug} style={{"--card-accent":`var(--${c.color})`} as React.CSSProperties}><div className="card-top"><span className={`category-tag ${c.color}`}><span>{c.icon}</span>{c.short}</span><SaveButton pair={p} saved={saved} toggle={toggle}/></div><Link href={`/terms/${p.slug}`} className="card-main"><h3>{p.a}<span className="versus">vs.</span>{p.b}</h3><p>{p.defA} {p.defB}</p></Link><div className="card-tags"><span className={`level-badge level-${p.level.toLowerCase()}`}>{p.level} · {p.readMinutes}m</span>{p.tags.slice(0,2).map(t=><span key={t}>#{t}</span>)}</div><div className="card-bottom"><span className={p.demo?"demo-badge":"reading-badge"}>{p.demo?<><span className="live-dot"/> Demo interaktif</>:<>↳ Contoh bertahap</>}</span><Link href={`/terms/${p.slug}`} aria-label={`Pelajari ${p.a} vs ${p.b}`}><ArrowUpRight size={18}/></Link></div></article>;})}</div>
    {!results.length&&<div className="empty-state"><Search size={32}/><h3>{collection&&!saved.length?"Koleksimu masih kosong":"Belum ketemu pasangannya"}</h3><p>{collection&&!saved.length?"Klik ikon bookmark pada istilah favorit untuk menyimpannya di sini.":"Coba kata kunci lain atau kurangi filter pencarian."}</p><button className="secondary-button" onClick={()=>{clear();if(collection&&!saved.length)showCollection(false);}}>Jelajahi istilah</button></div>}
    <div className="results-footer"><span>Menampilkan {results.length} dari {pairs.length} pasangan</span><div className="export-wrapper"><button className="text-button" disabled={!results.length} onClick={()=>setExporting(!exporting)} aria-expanded={exporting}><Download size={15}/> Ekspor cheatsheet <ChevronDown size={13}/></button>{exporting&&<div className="export-menu"><button onClick={()=>{download(results,"md");setExporting(false);}}>Markdown (.md)</button><button onClick={()=>{download(results,"json");setExporting(false);}}>JSON (.json)</button><button onClick={()=>{setExporting(false);window.print();}}>Cetak / Simpan PDF</button></div>}</div></div></div></div>
    </section><section className="bottom-banner"><div className="banner-icon"><Sparkles size={26}/></div><div><h2>Satu istilah baru, satu langkah lebih maju.</h2><p>Simpan yang berguna. Coba yang bikin penasaran. Belajar dengan caramu.</p></div><button onClick={()=>{clear();setDemo(true);showCollection(false);document.getElementById("catalog")?.scrollIntoView({behavior:"smooth"});}}>Coba playground <ArrowRight size={17}/></button></section>
  </main><Footer/></>;
}
