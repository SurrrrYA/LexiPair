"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, ExternalLink, Lightbulb, Maximize2, Minimize2, Share2 } from "lucide-react";
import { categories, pairs, type Pair } from "@/lib/data";
import { getLesson } from "@/lib/lessons";
import { readStorage, useScrollMemory, writeStorage } from "@/lib/client-storage";
import { CopyButton, Footer, Header, SaveButton, useBookmarks } from "./shared";
import { Playground } from "./playground";
import { ExampleWalkthrough } from "./example-walkthrough";
import { StudyPanel } from "./learning-widgets";

type ReaderPrefs = { format: string; focus: boolean; largeText: boolean };
const READER_KEY = "lexipair-reader-prefs";
const NAMING_FORMATS = ["camelCase", "snake_case", "kebab-case"];

export function Detail({ pair }: { pair: Pair }) {
  const { saved, toggle } = useBookmarks();
  const [format, setFormat] = useState("camelCase");
  const [message, setMessage] = useState("");
  const [focus, setFocus] = useState(false);
  const [largeText, setLargeText] = useState(false);
  const [prefsReady, setPrefsReady] = useState(false);
  const category = categories.find(c => c.id === pair.category)!;
  const lesson = getLesson(pair);
  const related = lesson.related.map(name => pairs.find(p => p.a === name)).filter((p): p is Pair => !!p);

  useScrollMemory(`/terms/${pair.slug}`, prefsReady);

  useEffect(() => {
    const stored = readStorage<Partial<ReaderPrefs>>(READER_KEY, {});
    if (typeof stored.format === "string" && NAMING_FORMATS.includes(stored.format)) setFormat(stored.format);
    setFocus(stored.focus === true);
    setLargeText(stored.largeText === true);
    setPrefsReady(true);
  }, []);
  useEffect(() => {
    if (!prefsReady) return;
    writeStorage(READER_KEY, { format, focus, largeText } satisfies ReaderPrefs);
  }, [prefsReady, format, focus, largeText]);
  useEffect(() => {
    writeStorage("lexipair-last-term", { slug: pair.slug, title: `${pair.a} vs. ${pair.b}` });
  }, [pair.slug, pair.a, pair.b]);
  useEffect(() => {
    const escape = (e: KeyboardEvent) => { if (e.key === "Escape") setFocus(false); };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, []);
  function name(value: string) {
    const words = value.toLowerCase().split(/\s+/);
    return format === "snake_case" ? words.join("_") : format === "kebab-case" ? words.join("-") : words.map((w, i) => i ? w[0].toUpperCase() + w.slice(1) : w).join("");
  }

  return <div className={`reader-shell ${focus ? "focus-mode" : ""} ${largeText ? "large-text" : ""}`}>
    <Header/>
    <main id="main" className="detail-page">
      <div className="reader-toolbar">
        <Link href="/" className="back-link"><ArrowLeft size={16}/> Kembali ke eksplorasi</Link>
        <div><button className="secondary-button text-size-button" onClick={() => setLargeText(!largeText)} aria-pressed={largeText} aria-label="Perbesar teks bacaan">Aa <span>{largeText ? "Teks besar" : "Ukuran teks"}</span></button>
          <button className="secondary-button" onClick={() => setFocus(!focus)} aria-pressed={focus}>{focus ? <Minimize2 size={16}/> : <Maximize2 size={16}/>} {focus ? "Keluar mode fokus" : "Mode fokus"}</button></div>
      </div>
      {focus && <p className="focus-hint">Mode fokus aktif · Tekan Esc untuk kembali ke tampilan biasa.</p>}
      <div className="detail-heading">
        <span className={`category-tag ${category.color}`}>{category.icon} {category.name}</span>
        <span className="level-badge">Level {pair.level} · {pair.readMinutes} menit baca</span>
        <h1>{pair.a} <span>vs.</span> {pair.b}</h1>
        <p>Dua istilah, dua peran. Pahami lewat contoh yang bisa kamu ikuti.</p>
        <div className="detail-actions">
          <SaveButton pair={pair} saved={saved} toggle={toggle} full/>
          <button className="secondary-button" onClick={async () => {
            try { await navigator.clipboard.writeText(window.location.href); setMessage("Tautan berhasil disalin."); }
            catch { setMessage("Tidak dapat menyalin. Salin URL melalui bilah alamat browser."); }
          }}><Share2 size={15}/> Bagikan</button>
          <span className="share-message" role="status">{message}</span>
        </div>
      </div>
      <section className="difference-summary" aria-labelledby="difference-title"><span className="summary-icon"><Lightbulb size={23}/></span><div><h2 id="difference-title">Bedanya apa?</h2><p>{lesson.summary}</p></div></section>
      <nav className="detail-toc" aria-label="Bagian artikel"><a href="#perbandingan">01 · Penjelasan</a><a href="#contoh">02 · Contoh kasus</a>{pair.demo && <a href="#playground">03 · Playground</a>}<a href="#kesalahan">Catatan penting</a></nav>
      <div className="comparison-grid" id="perbandingan">
        {(["a", "b"] as const).map((side, i) => <article className={`comparison-panel panel-${side}`} key={side}>
          <div className="comparison-index">0{i + 1} / {side === "a" ? "SISI PERTAMA" : "SISI KEDUA"}</div>
          <h2>{side === "a" ? pair.a : pair.b}</h2>
          <p className="definition">{side === "a" ? pair.defA : pair.defB}</p>
          <h3>Kapan digunakan?</h3><p>{side === "a" ? pair.useA : pair.useB}</p>
          <div className="code-heading"><span>CONTOH KODE</span><CopyButton text={side === "a" ? pair.codeA : pair.codeB}/></div>
          <pre><code>{side === "a" ? pair.codeA : pair.codeB}</code></pre>
          <div className="code-explanation"><h3>Yang dilakukan kode ini</h3><p>{lesson.explanation[i]}</p></div>
        </article>)}
      </div>
      <ExampleWalkthrough key={`example-${pair.slug}`} pair={pair} lesson={lesson}/>
      {pair.demo && <Playground key={`playground-${pair.slug}`} pair={pair}/>}
      <StudyPanel pair={pair}/>
      <section className="mistake-callout" id="kesalahan"><BookOpen size={22}/><div><h2>Yang sering tertukar</h2><p>{lesson.mistake}</p></div></section>
      <section className="terminology">
        <div><h2>Nama yang konsisten, kode yang rapi.</h2><p>Salin istilah dalam format penamaan yang kamu gunakan.</p></div>
        <select aria-label="Format penamaan" value={format} onChange={e => setFormat(e.target.value)}><option>camelCase</option><option>snake_case</option><option>kebab-case</option></select>
        <div className="naming-values">{[pair.a, pair.b].map(n => <div key={n}><code>{name(n)}</code><CopyButton text={name(n)}/></div>)}</div>
      </section>
      <div className="reference"><span>Pelajari lebih lanjut melalui dokumentasi kategori ini.</span><a href={pair.source} target="_blank" rel="noreferrer">Buka referensi <ExternalLink size={14}/></a></div>
      <section className="related"><span className="eyebrow">HUBUNGKAN KONSEPNYA</span><h2>Lanjut ke istilah yang berkaitan</h2><p>Dipilih berdasarkan hubungan konsep, termasuk dari kategori lain.</p><div>{related.map(p => <Link href={`/terms/${p.slug}`} key={p.slug}><span>{p.a} <i>vs.</i> {p.b}</span><ArrowRight size={18}/></Link>)}</div></section>
    </main>
    <Footer/>
  </div>;
}
