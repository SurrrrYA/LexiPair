"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Flame, RotateCcw, Download, Upload, BookOpen } from "lucide-react";
import { categories, pairs } from "@/lib/data";
import { duePairSlugs, exportLearning, importLearning, readLearning, recordVisit, resetLearning, reviewFlash, todayKey, type LearningState } from "@/lib/learning";
import { Header, Footer } from "@/components/shared";
import { ExamBox, QuizBox } from "@/components/learning-widgets";

const PATHS = [
  { name: "UI/UX Dasar", categories: ["design", "layout", "motion", "state", "components"] },
  { name: "Frontend Developer", categories: ["layout", "state", "components", "code", "a11y"] },
  { name: "Backend & Data", categories: ["database", "network", "pattern", "architecture"] },
  { name: "Keamanan Web", categories: ["network", "a11y", "architecture"] },
  { name: "Game Developer", categories: ["game", "code", "pattern"] },
  { name: "AI Dasar", categories: ["ai", "code", "pattern"] },
];
const LEVEL_ORDER: Record<string, number> = { Dasar: 0, Menengah: 1, Lanjut: 2 };
const DAILY_GOAL = 3;

function Bar({ value, max }: { value: number; max: number }) {
  const pct = max ? Math.round((value / max) * 100) : 0;
  return <div className="learn-bar" role="progressbar" aria-valuemin={0} aria-valuemax={max} aria-valuenow={value}><i style={{ width: `${pct}%` }}/></div>;
}

export default function LearningPage() {
  const [state, setState] = useState<LearningState>({ done: [], wrong: [], notes: {}, srs: {}, activity: {}, lastDay: "", streak: 0 });
  const [cardIndex, setCardIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [glossaryQuery, setGlossaryQuery] = useState("");
  const [importMsg, setImportMsg] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    recordVisit();
    const sync = () => setState(readLearning());
    sync();
    window.addEventListener("lexipair-learning", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("lexipair-learning", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const done = state.done;
  const doneSet = useMemo(() => new Set(done), [done]);
  const total = pairs.length;
  const today = todayKey();
  const todayCount = state.activity[today] || 0;
  const dailyPair = useMemo(() => {
    const day = new Date();
    const seed = day.getFullYear() * 372 + (day.getMonth() + 1) * 31 + day.getDate();
    return pairs[seed % pairs.length];
  }, []);
  const dueList = useMemo(() => {
    const due = duePairSlugs(state);
    const duePairs = pairs.filter(pair => due.has(pair.slug));
    return duePairs.length ? duePairs : pairs.filter(pair => !state.srs[pair.slug]).slice(0, 40);
  }, [state]);
  const flashPair = dueList[cardIndex % Math.max(1, dueList.length)] || pairs[0];
  const flashCard = state.srs[flashPair.slug];
  const recommendations = pairs.filter(pair => !doneSet.has(pair.slug)).slice(0, 4);
  const wrongPairs = state.wrong.map(slug => pairs.find(pair => pair.slug === slug)).filter((pair): pair is (typeof pairs)[number] => !!pair).slice(0, 8);
  const filteredGlossary = useMemo(() => {
    const query = glossaryQuery.trim().toLowerCase();
    return [...pairs].sort((a, b) => a.a.localeCompare(b.a)).filter(pair => !query || pair.a.toLowerCase().includes(query) || pair.b.toLowerCase().includes(query) || pair.defA.toLowerCase().includes(query) || [...pair.aliases, ...pair.tags].some(word => word.toLowerCase().includes(query)));
  }, [glossaryQuery]);
  const letters = useMemo(() => {
    const map = new Map<string, typeof pairs>();
    filteredGlossary.forEach(pair => {
      const letter = pair.a[0].toUpperCase();
      map.set(letter, [...(map.get(letter) || []), pair]);
    });
    return Array.from(map.entries());
  }, [filteredGlossary]);

  function rateFlash(correct: boolean) {
    reviewFlash(flashPair.slug, correct);
    setRevealed(false);
    setCardIndex(index => index + 1);
  }
  function doReset() {
    if (!window.confirm("Reset seluruh progres belajar, jadwal flashcard, dan catatan pribadi?")) return;
    resetLearning();
    setState(readLearning());
    setRevealed(false);
    setImportMsg("Progres berhasil direset.");
  }
  function doExport() {
    const url = URL.createObjectURL(new Blob([exportLearning()], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url; link.download = "lexipair-progres-belajar.json"; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async function doImport(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const result = importLearning(text);
    if (result.ok) { setState(readLearning()); setImportMsg("Progres berhasil diimpor."); }
    else setImportMsg(result.error || "Gagal mengimpor.");
    event.target.value = "";
  }

  return <><Header active="learn"/><main id="main" className="learn-page">
    <section className="learn-hero">
      <span className="eyebrow">MODUL BELAJAR LEXIPAIR</span>
      <h1>Belajar bertahap, <span>bukan sekadar membaca.</span></h1>
      <p>Ikuti jalur belajar, kerjakan kuis dan ujian acak, ulangi dengan flashcard terjadwal, dan simpan catatan pribadi. Semua progres tersimpan di browser ini tanpa login.</p>
      <div className="learn-summary">
        <div><strong>{done.length} / {total}</strong><span>istilah selesai</span><Bar value={done.length} max={total}/></div>
        <div><strong><Flame size={18}/> {state.streak} hari</strong><span>streak belajar aktif</span><small>Aktivitas hari ini: {todayCount}. Streak dihitung dari hari yang benar-benar kamu belajar.</small></div>
        <div><strong>{Math.min(todayCount, DAILY_GOAL)} / {DAILY_GOAL}</strong><span>target harian</span><Bar value={Math.min(todayCount, DAILY_GOAL)} max={DAILY_GOAL}/><small>{Object.keys(state.notes).length} catatan · {state.wrong.length} istilah perlu diulang · {dueList.length} kartu tersedia.</small></div>
      </div>
    </section>

    <section className="learn-section">
      <div className="learn-section-head"><h2>Rencana belajar</h2><p>Target ringan: 7 hari = 21 istilah, 30 hari = 90 istilah. Selesaikan minimal {DAILY_GOAL} aktivitas per hari untuk menjaga streak.</p></div>
      <div className="learn-two">
        <div className="learn-card"><span>RENCANA 7 HARI</span><strong>{Math.min(done.length, 21)} / 21</strong><Bar value={Math.min(done.length, 21)} max={21}/><small>sekitar 3 istilah per hari</small></div>
        <div className="learn-card"><span>RENCANA 30 HARI</span><strong>{Math.min(done.length, 90)} / 90</strong><Bar value={Math.min(done.length, 90)} max={90}/><small>sekitar 3 istilah per hari</small></div>
      </div>
    </section>

    <section className="learn-section">
      <div className="learn-section-head"><h2>Jalur belajar</h2><p>Urutan disusun dari level Dasar → Menengah → Lanjut lalu alfabetis. Selesaikan kuis tiap istilah untuk maju.</p></div>
      <div className="path-grid">
        {PATHS.map(path => {
          const pathPairs = pairs.filter(pair => (path.categories as string[]).includes(pair.category)).sort((a, b) => (LEVEL_ORDER[a.level] - LEVEL_ORDER[b.level]) || a.a.localeCompare(b.a));
          const pathDone = pathPairs.filter(pair => doneSet.has(pair.slug)).length;
          const nextSteps = pathPairs.filter(pair => !doneSet.has(pair.slug)).slice(0, 3);
          return <article className="path-card" key={path.name}>
            <div className="path-head"><h3>{path.name}</h3><b>{pathDone}/{pathPairs.length}</b></div>
            <Bar value={pathDone} max={pathPairs.length}/>
            <p>{path.categories.map(id => categories.find(c => c.id === id)?.name).filter(Boolean).join(" · ")}</p>
            <div className="path-steps">{nextSteps.map((pair, index) => <Link key={pair.slug} href={`/terms/${pair.slug}`}>{index + 1}. {pair.a} vs {pair.b} <small>({pair.level})</small> →</Link>)}{!nextSteps.length && <span>✓ Jalur selesai!</span>}</div>
          </article>;
        })}
      </div>
    </section>

    <section className="learn-section">
      <div className="learn-section-head"><h2>Tantangan hari ini</h2><p>Satu soal acak yang berganti setiap hari.</p></div>
      <div className="learn-card">
        <span className="eyebrow">TANTANGAN HARIAN</span>
        <h3>{dailyPair.a} vs {dailyPair.b}</h3>
        <QuizBox pair={dailyPair}/>
        <Link className="text-link" href={`/terms/${dailyPair.slug}`}>Buka materi lengkap →</Link>
      </div>
    </section>

    <section className="learn-section">
      <div className="learn-section-head"><h2>Ujian acak</h2><p>Uji pemahaman dengan 5 soal acak dari kategori pilihan. Jawaban salah otomatis masuk review.</p></div>
      <ExamBox/>
    </section>

    <section className="learn-section">
      <div className="learn-section-head"><h2>Flashcard & spaced repetition</h2><p>Kartu yang belum dikuasai atau sudah jatuh tempo muncul lebih dulu. Jawaban benar dijadwalkan ulang 1, 3, 7, 14, lalu 30 hari.</p></div>
      <div className="flashcard">
        <span className="eyebrow">FLASHCARD · {dueList.length} KARTU TERSEDIA {flashCard ? `· JADWAL ${flashCard.interval} HARI` : ""}</span>
        <p className="quiz-statement">{flashPair.defA}</p>
        {revealed ? (
          <>
            <h3>{flashPair.a}</h3>
            <p>{flashPair.useA}</p>
            <div className="learn-actions"><button type="button" className="primary-button compact" onClick={() => rateFlash(true)}>Benar ✓</button><button type="button" className="secondary-button compact" onClick={() => rateFlash(false)}>Salah ✕</button></div>
          </>
        ) : <button type="button" className="primary-button" onClick={() => setRevealed(true)}>Tampilkan jawaban</button>}
        <button type="button" className="secondary-button compact" onClick={() => { setCardIndex(index => index + 1); setRevealed(false); }}>Lewati →</button>
      </div>
    </section>

    <section className="learn-section">
      <div className="learn-section-head"><h2>Perlu diulang & rekomendasi</h2><p>Jawaban yang salah muncul di sini sampai dijawab benar; flashcard salah dijadwalkan ulang besok.</p></div>
      <div className="learn-two">
        <div className="learn-card"><span>REVIEW JAWABAN SALAH</span>
          {wrongPairs.length ? <div className="learn-links">{wrongPairs.map(pair => <Link key={pair.slug} href={`/terms/${pair.slug}`}>{pair.a} vs {pair.b} →</Link>)}</div> : <p>Belum ada jawaban salah. Terus belajar!</p>}
        </div>
        <div className="learn-card"><span>BELAJAR BERIKUTNYA</span>
          {recommendations.length ? <div className="learn-links">{recommendations.map(pair => <Link key={pair.slug} href={`/terms/${pair.slug}`}>{pair.a} vs {pair.b} →</Link>)}</div> : <p>Semua istilah sudah selesai. Luar biasa!</p>}
        </div>
      </div>
    </section>

    <section className="learn-section">
      <div className="learn-section-head"><h2>Progres per kategori</h2><p>Pantau kategori mana yang sudah kamu kuasai.</p></div>
      <div className="category-progress">
        {categories.map(category => {
          const catPairs = pairs.filter(pair => pair.category === category.id);
          const catDone = catPairs.filter(pair => doneSet.has(pair.slug)).length;
          return <div className="cat-progress-item" key={category.id}><span className={`category-symbol ${category.color}`}>{category.icon}</span><div><strong>{category.name}</strong><Bar value={catDone} max={catPairs.length}/></div><small>{catDone}/{catPairs.length}</small></div>;
        })}
      </div>
    </section>

    <section className="learn-section" id="glosarium">
      <div className="learn-section-head"><h2><BookOpen size={19}/> Glosarium A–Z</h2><p>Semua {total} pasangan istilah diurutkan alfabetis.</p></div>
      <div className="glossary-search"><input type="search" value={glossaryQuery} onChange={e => setGlossaryQuery(e.target.value)} placeholder="Cari istilah di glosarium..." aria-label="Cari di glosarium"/><span>{filteredGlossary.length} pasangan</span></div>
      <div className="glossary">
        {letters.map(([letter, items]) => <div className="glossary-group" key={letter}><h3>{letter}</h3><div>{items.map(pair => <Link key={pair.slug} href={`/terms/${pair.slug}`}>{pair.a} <i>vs</i> {pair.b}</Link>)}</div></div>)}
        {!letters.length && <p className="learn-empty">Tidak ada istilah yang cocok.</p>}
      </div>
    </section>

    <div className="learn-reset">
      <div className="learn-actions">
        <button type="button" className="secondary-button" onClick={doExport}><Download size={15}/> Ekspor progres</button>
        <button type="button" className="secondary-button" onClick={() => fileRef.current?.click()}><Upload size={15}/> Impor progres</button>
        <input ref={fileRef} type="file" accept="application/json,.json" aria-label="Impor file progres" onChange={doImport} hidden/>
        <button type="button" className="secondary-button" onClick={doReset}><RotateCcw size={15}/> Reset progres belajar</button>
      </div>
      <span>{importMsg || "Ekspor/impor mencakup status selesai, jadwal flashcard, review, dan catatan pribadi. Reset akan meminta konfirmasi."}</span>
    </div>
  </main><Footer/></>;
}
