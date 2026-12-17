"use client";

import { useEffect, useRef, useState } from "react";
import type { Pair } from "@/lib/data";
import { LabShell, LabStatus, SideChooser } from "./lab-ui";

const codeChip = (value: unknown) => JSON.stringify(value);

export function MapForEachLab({ pair }: { pair: Pair }) {
  const numbers = [1, 2, 3, 4];
  const [side, setSide] = useState<"a" | "b">("a");
  const [run, setRun] = useState(false);
  const doubled = numbers.map(n => n * 2);
  const sideEffect: number[] = [];
  numbers.forEach(n => { sideEffect.push(n * 2); });

  function choose(next: "a" | "b") { setSide(next); setRun(false); }
  function reset() { setSide("a"); setRun(false); }

  return (
    <LabShell
      chip="Iterasi array"
      instruction="Klik Jalankan. map mengembalikan array baru hasil transformasi; forEach mengembalikan undefined dan hasilnya berasal dari efek samping (push ke array lain)."
      onReset={reset}
      note="Gunakan map jika membutuhkan array hasil. Gunakan forEach jika hanya ingin menjalankan aksi untuk tiap item."
    >
      <SideChooser pair={pair} side={side} onChange={choose}>
        <button type="button" className="primary-button" onClick={() => setRun(true)}>{side === "a" ? "Jalankan map" : "Jalankan forEach"}</button>
      </SideChooser>
      <div className="lab-stage fn-stage">
        <div className="fn-code">{side === "a" ? "const hasil = angka.map(n => n * 2);" : "const hasil = [];\nangka.forEach(n => hasil.push(n * 2));"}</div>
        <div className="fn-output-grid">
          <div className="fn-card"><span>Array asli</span><code>{codeChip(numbers)}</code></div>
          <div className="fn-card"><span>Nilai return</span><code className="fn-return">{run ? (side === "a" ? "array [2, 4, 6, 8]" : "undefined") : "—"}</code></div>
          <div className="fn-card fn-wide"><span>{side === "a" ? "Array hasil map" : "Efek samping: hasil.push"}</span><code className="fn-result">{run ? codeChip(doubled) : "—"}</code></div>
        </div>
      </div>
      <LabStatus>
        {!run
          ? side === "a" ? "map siap mengubah setiap angka menjadi dua kali lipat dan mengembalikan array baru." : "forEach siap menjalankan callback; nilai return-nya selalu undefined."
          : side === "a"
            ? "map: [1,2,3,4] → array baru [2,4,6,8]. Jumlah item tetap 4, array asli tidak berubah."
            : "forEach: mengembalikan undefined, tetapi callback mendorong [2,4,6,8] ke array efek samping."}
      </LabStatus>
    </LabShell>
  );
}

export function SliceSpliceLab({ pair }: { pair: Pair }) {
  const original = ["Fade", "Slide", "Scale", "Ease"];
  const [side, setSide] = useState<"a" | "b">("a");
  const [run, setRun] = useState(false);
  const result = original.slice(1, 3);
  const mutated = [...original];
  mutated.splice(1, 2);

  function choose(next: "a" | "b") { setSide(next); setRun(false); }
  function reset() { setSide("a"); setRun(false); }

  return (
    <LabShell
      chip="Mutasi array"
      instruction="Klik Jalankan. slice(1, 3) menyalin dua elemen tanpa mengubah array asal; splice(1, 2) menghapus dua elemen dari array asal dan mengembalikan yang dihapus."
      onReset={reset}
      note="slice(start, end) berhenti sebelum end. splice(start, deleteCount) memutasi array asal."
    >
      <SideChooser pair={pair} side={side} onChange={choose}>
        <button type="button" className="primary-button" onClick={() => setRun(true)}>{side === "a" ? "Jalankan slice" : "Jalankan splice"}</button>
      </SideChooser>
      <div className="lab-stage fn-stage">
        <div className="fn-code">{side === "a" ? "const potong = items.slice(1, 3);" : "const dihapus = items.splice(1, 2);"}</div>
        <div className="fn-output-grid">
          <div className="fn-card"><span>Array asli setelah operasi</span><code className="fn-array-original">{run && side === "b" ? codeChip(mutated) : codeChip(original)}</code></div>
          <div className="fn-card"><span>Nilai return</span><code className="fn-array-result">{run ? codeChip(result) : "—"}</code></div>
        </div>
      </div>
      <LabStatus>
        {!run
          ? "Pilih slice atau splice lalu klik Jalankan untuk melihat nilai return dan isi array asal."
          : side === "a"
            ? "slice: mengembalikan ['Slide','Scale'] sebagai salinan; array asal tetap 4 elemen."
            : "splice: mengembalikan ['Slide','Scale'] yang dihapus; array asal berubah menjadi ['Fade','Ease']."}
      </LabStatus>
    </LabShell>
  );
}

export function FindFilterLab({ pair }: { pair: Pair }) {
  const terms = [
    { name: "Fade In", demo: true },
    { name: "Sync", demo: false },
    { name: "Slide In", demo: true },
    { name: "FIFO", demo: true },
  ];
  const [side, setSide] = useState<"a" | "b">("a");
  const [run, setRun] = useState(false);
  const found = terms.find(term => term.demo);
  const filtered = terms.filter(term => term.demo);

  function choose(next: "a" | "b") { setSide(next); setRun(false); }
  function reset() { setSide("a"); setRun(false); }

  return (
    <LabShell
      chip="Pencarian elemen"
      instruction="Klik Jalankan. find mengembalikan satu objek pertama yang cocok; filter mengembalikan array semua objek yang cocok dengan kondisi."
      onReset={reset}
      note="find → elemen atau undefined. filter → array (bisa kosong)."
    >
      <SideChooser pair={pair} side={side} onChange={choose}>
        <button type="button" className="primary-button" onClick={() => setRun(true)}>{side === "a" ? "Jalankan find" : "Jalankan filter"}</button>
      </SideChooser>
      <div className="lab-stage fn-stage">
        <div className="fn-code">{side === "a" ? "terms.find(t => t.demo)" : "terms.filter(t => t.demo)"}</div>
        <div className="fn-source-list">{terms.map(term => <span key={term.name} className={term.demo ? "is-true" : ""}>{term.name}<small>{term.demo ? "demo ✓" : "tanpa demo"}</small></span>)}</div>
        <div className="fn-card fn-wide">
          <span>{side === "a" ? "Hasil find (satu objek)" : "Hasil filter (array)"}</span>
          <code className="fn-result">{!run ? "—" : side === "a" ? codeChip(found) : codeChip(filtered)}</code>
        </div>
      </div>
      <LabStatus>
        {!run
          ? "Pilih find atau filter lalu klik Jalankan."
          : side === "a"
            ? "find: berhenti pada kecocokan pertama → satu objek Fade In { name, demo: true }."
            : "filter: memeriksa semua elemen → array berisi Fade In, Slide In, dan FIFO."}
      </LabStatus>
    </LabShell>
  );
}

export function SomeEveryLab({ pair }: { pair: Pair }) {
  const [side, setSide] = useState<"a" | "b">("a");
  const [allEven, setAllEven] = useState(true);
  const [run, setRun] = useState(false);
  const numbers = allEven ? [2, 4, 6, 8] : [2, 4, 6, 9];
  const result = side === "a" ? numbers.some(n => n % 2 === 0) : numbers.every(n => n % 2 === 0);

  function choose(next: "a" | "b") { setSide(next); setRun(false); }
  function reset() { setSide("a"); setAllEven(true); setRun(false); }
  function toggle() { setAllEven(value => !value); setRun(false); }

  return (
    <LabShell
      chip="Uji boolean array"
      instruction="Ubah nilai terakhir menjadi 9 atau kembali ke 8, lalu jalankan some/every. some cukup satu elemen genap; every mensyaratkan semua elemen genap."
      onReset={reset}
      note="Keduanya mengembalikan boolean dan berhenti lebih awal saat hasil sudah bisa ditentukan."
    >
      <SideChooser pair={pair} side={side} onChange={choose}>
        <button type="button" className="primary-button" onClick={() => setRun(true)}>{side === "a" ? "Jalankan some" : "Jalankan every"}</button>
      </SideChooser>
      <div className="lab-stage fn-stage">
        <div className="fn-code">{side === "a" ? "angka.some(n => n % 2 === 0)" : "angka.every(n => n % 2 === 0)"}</div>
        <div className="fn-source-list">{numbers.map((number, index) => <span key={index} className={number % 2 === 0 ? "is-true" : "is-false"}>{number}<small>{number % 2 === 0 ? "genap" : "ganjil"}</small></span>)}</div>
        <div className="fn-card fn-wide"><span>Nilai boolean</span><code className="fn-boolean">{run ? String(result) : "—"}</code></div>
        <button type="button" className="secondary-button" onClick={toggle}>{allEven ? "Ubah nilai terakhir jadi 9" : "Kembalikan nilai terakhir jadi 8"}</button>
      </div>
      <LabStatus>
        {!run
          ? side === "a" ? "some mengembalikan true jika minimal satu angka genap." : "every mengembalikan true hanya jika semua angka genap."
          : side === "a"
            ? `some: ${result ? "true, karena angka 2 genap; berhenti di kecocokan pertama." : "false, tidak ada angka genap."}`
            : `every: ${result ? "true, semua angka genap." : "false, karena 9 ganjil; berhenti di kegagalan pertama."}`}
      </LabStatus>
    </LabShell>
  );
}

export function EffectOrderLab({ pair }: { pair: Pair }) {
  const [side, setSide] = useState<"a" | "b">("a");
  const [run, setRun] = useState(0);
  const steps = side === "a" ? ["Render", "Paint", "useEffect"] : ["Render", "useLayoutEffect", "Paint"];

  function choose(next: "a" | "b") { setSide(next); setRun(0); }
  function reset() { setSide("a"); setRun(0); }

  return (
    <LabShell
      chip="Urutan lifecycle React"
      instruction="Klik Putar urutan. useEffect berjalan setelah paint (Render → Paint → Effect); useLayoutEffect berjalan sinkron sebelum paint (Render → Layout Effect → Paint)."
      onReset={reset}
      note="useLayoutEffect cocok untuk mengukur layout sebelum terlihat; useEffect umumnya dipakai untuk fetch, subscription, atau timer."
    >
      <SideChooser pair={pair} side={side} onChange={choose}>
        <button type="button" className="primary-button" onClick={() => setRun(value => value + 1)}>Putar urutan</button>
      </SideChooser>
      <div className="lab-stage fn-stage">
        <div className="fn-order" key={`${run}-${side}`}>
          {steps.map((step, index) => (
            <div key={step} className={`fn-step ${run > 0 ? "is-running" : ""}`} style={{ animationDelay: `${index * 320}ms` }}>
              <span>{index + 1}</span>{step}
            </div>
          ))}
        </div>
        <p className="fn-hint">{side === "a" ? "Efek berjalan setelah browser menggambar halaman." : "Efek berjalan sebelum browser menggambar halaman."}</p>
      </div>
      <LabStatus>
        {side === "a"
          ? "useEffect: Render → Paint → useEffect. Efek berjalan setelah perubahan terlihat di layar."
          : "useLayoutEffect: Render → useLayoutEffect → Paint. Efek berjalan sinkron sebelum layar diperbarui."}
      </LabStatus>
    </LabShell>
  );
}

export function MemoCallbackLab({ pair }: { pair: Pair }) {
  const [side, setSide] = useState<"a" | "b">("a");
  const [n, setN] = useState(2);
  const [computed, setComputed] = useState(4);
  const [computations, setComputations] = useState(1);
  const [renderCount, setRenderCount] = useState(0);
  const [fnVersion, setFnVersion] = useState(1);
  const [callResult, setCallResult] = useState<number | null>(null);
  const [message, setMessage] = useState("");

  function renderAgain() {
    const nextRender = renderCount + 1;
    setRenderCount(nextRender);
    setMessage(side === "a"
      ? `useMemo: render #${nextRender} memakai ulang hasil ${computed} tanpa menghitung ulang.`
      : `useCallback: render #${nextRender} memakai ulang fungsi referensi #${fnVersion}.`);
  }
  function changeInput() {
    const next = n + 1;
    setN(next); setComputed(next * next); setComputations(value => value + 1); setFnVersion(value => value + 1); setCallResult(null);
    setMessage(side === "a"
      ? `useMemo: dependensi n berubah menjadi ${next}; hasil dihitung ulang menjadi ${next * next}.`
      : `useCallback: dependensi n berubah; fungsi baru dengan referensi #${fnVersion + 1} dibuat.`);
  }
  function callCallback() {
    const value = n * 2;
    setCallResult(value);
    setMessage(`useCallback: memanggil fungsi referensi #${fnVersion} menghasilkan ${value} tanpa membuat fungsi baru.`);
  }
  function choose(next: "a" | "b") { setSide(next); setMessage(""); setCallResult(null); }
  function reset() { setSide("a"); setN(2); setComputed(4); setComputations(1); setRenderCount(0); setFnVersion(1); setCallResult(null); setMessage(""); }

  return (
    <LabShell
      chip="Simulasi cache React"
      instruction="Render ulang komponen tanpa mengubah n: useMemo memakai ulang nilai hasil, useCallback memakai ulang referensi fungsi. Ubah n untuk melihat cache diperbarui."
      onReset={reset}
      note="useMemo menyimpan nilai hasil perhitungan. useCallback menyimpan identitas fungsi agar stabil antar-render."
    >
      <SideChooser pair={pair} side={side} onChange={choose}>
        <button type="button" className="primary-button" onClick={renderAgain}>Render ulang komponen</button>
      </SideChooser>
      <div className="lab-stage fn-stage">
        <div className="fn-output-grid">
          <div className="fn-card"><span>Input n</span><code>{n}</code></div>
          {side === "a" ? (
            <>
              <div className="fn-card"><span>useMemo → hasil</span><code className="fn-memo-value">{computed}</code></div>
              <div className="fn-card"><span>Perhitungan dijalankan</span><code className="fn-memo-count">{computations}×</code></div>
            </>
          ) : (
            <>
              <div className="fn-card"><span>useCallback → referensi</span><code className="fn-callback-ref">fungsi #{fnVersion}</code></div>
              <div className="fn-card"><span>Hasil pemanggilan</span><code className="fn-callback-value">{callResult ?? "—"}</code></div>
            </>
          )}
          <div className="fn-card fn-wide"><span>Render ke-</span><code>{renderCount}</code></div>
        </div>
        <div className="fn-actions">
          <button type="button" className="secondary-button" onClick={changeInput}>Ubah input n</button>
          {side === "b" && <button type="button" className="secondary-button" onClick={callCallback}>Panggil callback</button>}
        </div>
      </div>
      <LabStatus>
        {message || (side === "a"
          ? "useMemo: klik Render ulang—nilai hasil tetap dipakai ulang. Ubah input n untuk invalidasi cache."
          : "useCallback: klik Render ulang—referensi fungsi tetap sama. Klik Panggil callback untuk melihat hasilnya.")}
      </LabStatus>
    </LabShell>
  );
}

export function LetConstLab({ pair }: { pair: Pair }) {
  const [side, setSide] = useState<"a" | "b">("a");
  const [count, setCount] = useState(0);
  const [message, setMessage] = useState("");

  function choose(next: "a" | "b") { setSide(next); setCount(0); setMessage(""); }
  function reset() { setSide("a"); setCount(0); setMessage(""); }
  function run() {
    if (side === "a") {
      const next = count + 1;
      setCount(next);
      setMessage(`let: count di-reassign dari ${count} menjadi ${next}.`);
    } else {
      setMessage("const: TypeError: Assignment to constant variable. count tetap 0.");
    }
  }

  return (
    <LabShell
      chip="Deklarasi variabel"
      instruction="Klik tombol untuk mencoba count++. let mengizinkan reassign sehingga nilai naik; const menolak reassign sehingga nilai tetap dan muncul error."
      onReset={reset}
      note="const mengunci ikatan variabel, bukan membekukan isi objek. const user = { name: 'Ayu' }; user.name = 'Bima' tetap boleh."
    >
      <SideChooser pair={pair} side={side} onChange={choose}>
        <button type="button" className="primary-button" onClick={run}>{side === "a" ? "Jalankan count++" : "Coba count++"}</button>
      </SideChooser>
      <div className="lab-stage fn-stage">
        <div className="fn-code">{side === "a" ? `let count = ${count};\ncount++;` : "const count = 0;\ncount++;"}</div>
        <div className="fn-card fn-wide"><span>Nilai count</span><code className="fn-var-value">{count}</code></div>
      </div>
      <LabStatus tone={message.startsWith("const:") ? "bad" : message ? "good" : "neutral"}>
        {message || (side === "a" ? "let: variabel boleh di-reassign kapan saja." : "const: variabel tidak boleh di-reassign setelah inisialisasi.")}
      </LabStatus>
    </LabShell>
  );
}

export function EqualityLab({ pair }: { pair: Pair }) {
  const cases = [
    { label: '"5" vs 5', left: '"5"', right: "5", loose: true, strict: false },
    { label: '"0" vs false', left: '"0"', right: "false", loose: true, strict: false },
    { label: '"" vs 0', left: '""', right: "0", loose: true, strict: false },
    { label: "null vs undefined", left: "null", right: "undefined", loose: true, strict: false },
  ];
  const [side, setSide] = useState<"a" | "b">("a");
  const [index, setIndex] = useState(0);
  const [run, setRun] = useState(false);
  const sample = cases[index];
  const result = side === "a" ? sample.loose : sample.strict;

  function choose(next: "a" | "b") { setSide(next); setRun(false); }
  function reset() { setSide("a"); setIndex(0); setRun(false); }

  return (
    <LabShell
      chip="Perbandingan JavaScript"
      instruction="Pilih contoh, lalu klik Bandingkan. == mengonversi tipe lebih dulu sehingga banyak pasangan berbeda tipe menjadi true; === mensyaratkan tipe dan nilai sama."
      onReset={reset}
      note="Gunakan === secara default. Operator == masih berguna untuk null == undefined, tetapi aturan koersinya mudah menjebak."
    >
      <SideChooser pair={pair} side={side} onChange={choose}>
        <button type="button" className="primary-button" onClick={() => setRun(true)}>Bandingkan</button>
      </SideChooser>
      <label className="lab-slider">Contoh perbandingan
        <select value={index} onChange={e => { setIndex(Number(e.target.value)); setRun(false); }} aria-label="Contoh perbandingan">
          {cases.map((item, i) => <option key={item.label} value={i}>{item.label}</option>)}
        </select>
      </label>
      <div className="lab-stage fn-stage">
        <div className="fn-equality">
          <code>{sample.left}</code><b>{side === "a" ? "==" : "==="}</b><code>{sample.right}</code>
        </div>
        <div className="fn-card fn-wide"><span>Hasil</span><code className="fn-equality-result">{run ? String(result) : "—"}</code></div>
      </div>
      <LabStatus>
        {!run
          ? side === "a" ? "== membandingkan setelah konversi tipe otomatis (loose equality)." : "=== membandingkan tipe dan nilai tanpa konversi (strict equality)."
          : side === "a"
            ? `Loose ==: ${sample.left} == ${sample.right} → ${result}. Tipe berbeda dikonversi dulu sebelum dibandingkan.`
            : `Strict ===: ${sample.left} === ${sample.right} → ${result}. Tipe string, number, boolean, null, dan undefined tidak dicampur.`}
      </LabStatus>
    </LabShell>
  );
}

export function RafIntervalLab({ pair }: { pair: Pair }) {
  const [side, setSide] = useState<"a" | "b">("a");
  const [running, setRunning] = useState(false);
  const [position, setPosition] = useState(0);
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!running) return;
    let raf = 0;
    let interval: ReturnType<typeof setInterval> | null = null;
    let timeout: ReturnType<typeof setTimeout> | null = null;
    if (side === "a") {
      const start = performance.now();
      const tick = (now: number) => {
        const elapsed = now - start;
        setPosition(Math.min(100, (elapsed / 1000) * 100));
        setCount(value => value + 1);
        if (elapsed < 1000) raf = requestAnimationFrame(tick);
        else setRunning(false);
      };
      raf = requestAnimationFrame(tick);
    } else {
      interval = setInterval(() => {
        setPosition(value => Math.min(100, value + 8));
        setCount(value => value + 1);
      }, 100);
      timeout = setTimeout(() => setRunning(false), 1000);
    }
    return () => {
      cancelAnimationFrame(raf);
      if (interval) clearInterval(interval);
      if (timeout) clearTimeout(timeout);
    };
  }, [running, side]);

  function choose(next: "a" | "b") { setRunning(false); setSide(next); setPosition(0); setCount(0); }
  function reset() { setRunning(false); setSide("a"); setPosition(0); setCount(0); }

  return (
    <LabShell
      chip="Loop animasi browser"
      instruction="Klik Putar animasi. requestAnimationFrame dipanggil mengikuti frame layar; setInterval memanggil callback tiap 100 ms tanpa peduli frame. Amati jumlah tick/frame dan gerak titik."
      onReset={reset}
      note="Jumlah frame requestAnimationFrame bergantung refresh rate perangkat dan beban browser. Contoh berjalan 1 detik."
    >
      <SideChooser pair={pair} side={side} onChange={choose}>
        <button type="button" className="primary-button" onClick={() => setRunning(true)} disabled={running}>Putar animasi</button>
      </SideChooser>
      <div className="lab-stage fn-stage">
        <div className="fn-raf-track"><span className="fn-raf-dot" style={{ left: `${position}%` }}/></div>
        <div className="fn-output-grid">
          <div className="fn-card"><span>{side === "a" ? "Frame rAF" : "Tick interval"}</span><code className="fn-frame-count">{count}</code></div>
          <div className="fn-card"><span>Posisi</span><code>{Math.round(position)}%</code></div>
        </div>
      </div>
      <LabStatus>
        {side === "a"
          ? running ? `requestAnimationFrame berjalan: ${count} frame tercatat, posisi ${Math.round(position)}%.` : `requestAnimationFrame: ${count} frame tercatat dalam 1 detik; sinkron dengan siklus render browser.`
          : running ? `setInterval berjalan: ${count} tick (100 ms), posisi ${Math.round(position)}%; tidak dijamin sinkron dengan frame layar.` : `setInterval: ${count} tick dicatat; setiap 100 ms tanpa menjamin sinkronisasi refresh layar.`}
      </LabStatus>
    </LabShell>
  );
}

export function HashEncryptLab({ pair }: { pair: Pair }) {
  const [side, setSide] = useState<"a" | "b">("a");
  const [text, setText] = useState("rahasia123");
  const [output, setOutput] = useState("");
  const [plain, setPlain] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const payload = useRef<{ key: CryptoKey; iv: Uint8Array<ArrayBuffer>; bytes: ArrayBuffer } | null>(null);
  const generation = useRef(0);

  useEffect(() => () => { generation.current++; }, []);
  function choose(next: "a" | "b") { generation.current++; setSide(next); setOutput(""); setPlain(""); setError(""); payload.current = null; }
  function reset() { generation.current++; setSide("a"); setText("rahasia123"); setOutput(""); setPlain(""); setError(""); setBusy(false); payload.current = null; }
  async function run() {
    const current = ++generation.current;
    setBusy(true); setError(""); setOutput(""); setPlain(""); payload.current = null;
    try {
      if (!globalThis.crypto?.subtle) throw new Error("Web Crypto tidak tersedia. Buka lewat HTTPS atau localhost.");
      if (side === "a") {
        const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
        if (current !== generation.current) return;
        setOutput(Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join(""));
      } else {
        const key = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
        const iv = crypto.getRandomValues(new Uint8Array(12));
        const bytes = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(text));
        if (current !== generation.current) return;
        payload.current = { key, iv, bytes };
        setOutput(Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, "0")).join(""));
      }
    } catch (e) {
      if (current === generation.current) setError(e instanceof Error ? e.message : "Proses gagal.");
    } finally {
      if (current === generation.current) setBusy(false);
    }
  }
  async function decrypt() {
    if (!payload.current) return;
    const current = generation.current;
    const { key, iv, bytes } = payload.current;
    setBusy(true); setError("");
    try {
      const result = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, bytes);
      if (current === generation.current) setPlain(new TextDecoder().decode(result));
    } catch {
      if (current === generation.current) setError("Dekripsi gagal. Enkripsi ulang pesan untuk mencoba lagi.");
    } finally {
      if (current === generation.current) setBusy(false);
    }
  }

  return (
    <LabShell
      chip="Kriptografi browser"
      instruction="Hashing SHA-256 mengubah pesan menjadi digest satu arah berukuran tetap. Encryption AES-GCM menghasilkan ciphertext yang bisa didekripsi kembali dengan kunci yang sama."
      onReset={reset}
      note="Tidak ada data dikirim ke server. Kunci enkripsi hanya ada di memori demo dan hilang saat halaman ditutup."
    >
      <SideChooser pair={pair} side={side} onChange={choose}>
        <button type="button" className="primary-button" onClick={run} disabled={busy || !text.trim()}>{side === "a" ? "Hash SHA-256" : "Enkripsi AES-GCM"}</button>
      </SideChooser>
      <div className="fn-hash-wrap">
        <label className="lab-input">Pesan uji
          <input
            type="text"
            aria-label="Pesan uji"
            maxLength={200}
            value={text}
            disabled={busy}
            onChange={e => { generation.current++; setText(e.target.value); setOutput(""); setPlain(""); setError(""); payload.current = null; }}
          />
        </label>
      </div>
      <div className="lab-stage fn-stage">
        <div className="fn-card fn-wide"><span>{side === "a" ? "SHA-256 digest (hex)" : "AES-GCM ciphertext (hex)"}</span><code className="fn-hash-output">{output || "Hasil akan muncul di sini."}</code></div>
        {side === "b" && (
          <div className="fn-card fn-wide">
            <span>Hasil dekripsi</span>
            <code className="fn-decrypted">{plain || "Klik Dekripsi setelah ciphertext dibuat."}</code>
            <button type="button" className="secondary-button" onClick={decrypt} disabled={busy || !output || !payload.current}>Dekripsi</button>
          </div>
        )}
        {error && <p role="alert" className="lab-error">{error}</p>}
      </div>
      <LabStatus tone={error ? "bad" : plain ? "good" : output ? "good" : "neutral"}>
        {error || (side === "a"
          ? output ? `Hashing: SHA-256 menghasilkan digest ${output.length} karakter hex. Satu arah—tidak bisa dikembalikan ke pesan asli.` : "Hashing siap. Klik Hash SHA-256 untuk menghasilkan digest."
          : plain ? `Encryption: ciphertext berhasil didekripsi kembali menjadi "${plain}". Proses enkripsi dua arah dengan kunci yang tepat.` : output ? "Encryption: ciphertext dibuat. Klik Dekripsi untuk membuktikan pesan bisa dikembalikan." : "Encryption siap. Klik Enkripsi AES-GCM lalu Dekripsi.")}
      </LabStatus>
    </LabShell>
  );
}

export function StorageLab({ pair }: { pair: Pair }) {
  const key = "lexipair-lab-storage-demo";
  const [side, setSide] = useState<"a" | "b">("a");
  const [input, setInput] = useState("Belajar LexiPair");
  const [current, setCurrent] = useState<string | null>(null);
  const [newTab, setNewTab] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  const storage = () => side === "a" ? window.localStorage : window.sessionStorage;
  useEffect(() => () => { try { window.localStorage.removeItem(key); window.sessionStorage.removeItem(key); } catch { /* ignore */ } }, []);
  function choose(next: "a" | "b") { setSide(next); setCurrent(null); setNewTab(null); setMessage(""); }
  function reset() {
    setSide("a"); setInput("Belajar LexiPair"); setCurrent(null); setNewTab(null); setMessage("");
    try { window.localStorage.removeItem(key); window.sessionStorage.removeItem(key); } catch { /* ignore */ }
  }
  function save() { storage().setItem(key, input); setCurrent(input); setNewTab(null); setMessage(side === "a" ? "localStorage: nilai disimpan untuk origin ini dan bertahan setelah tab ditutup." : "sessionStorage: nilai disimpan hanya untuk tab ini dan hilang saat tab ditutup."); }
  function read() { const value = storage().getItem(key); setCurrent(value); setMessage(value ? `Membaca ${side === "a" ? "localStorage" : "sessionStorage"}: "${value}".` : `${side === "a" ? "localStorage" : "sessionStorage"} kosong untuk key ini.`); }
  function remove() { storage().removeItem(key); setCurrent(null); setNewTab(null); setMessage("Nilai dihapus dari storage yang dipilih."); }
  function simulateNewTab() {
    if (side === "a") { const value = window.localStorage.getItem(key); setNewTab(value ?? "(kosong)"); }
    else setNewTab("(kosong)");
  }

  return (
    <LabShell
      chip="Web Storage browser"
      instruction="Simpan nilai di localStorage atau sessionStorage. localStorage bertahan di tab baru pada origin yang sama; sessionStorage hanya hidup di tab saat ini, sehingga simulasi tab baru kosong."
      onReset={reset}
      note="Kunci demo dibersihkan saat Reset atau keluar halaman. Jangan menyimpan token rahasia atau data sensitif di Web Storage."
    >
      <SideChooser pair={pair} side={side} onChange={choose} />
      <div className="fn-storage-wrap">
        <label className="lab-input">Nilai disimpan
          <input type="text" aria-label="Nilai disimpan" value={input} onChange={e => setInput(e.target.value)}/>
        </label>
      </div>
      <div className="lab-stage fn-stage">
        <div className="fn-output-grid">
          <div className="fn-card"><span>Tab ini</span><code className="fn-storage-current">{current ?? "(belum dibaca)"}</code></div>
          <div className="fn-card"><span>Tab baru (simulasi)</span><code className="fn-storage-newtab">{newTab ?? "—"}</code></div>
        </div>
        <div className="fn-actions">
          <button type="button" className="primary-button" onClick={save}>Simpan nilai</button>
          <button type="button" className="secondary-button" onClick={read}>Baca ulang</button>
          <button type="button" className="secondary-button" onClick={remove}>Hapus</button>
          <button type="button" className="secondary-button" onClick={simulateNewTab}>Simulasikan tab baru</button>
        </div>
      </div>
      <LabStatus>{message || (side === "a" ? "localStorage: data per origin, bertahan setelah tab ditutup." : "sessionStorage: data per tab, hilang saat tab ditutup.")}</LabStatus>
    </LabShell>
  );
}

export function SsrCsrLab({ pair }: { pair: Pair }) {
  const [side, setSide] = useState<"a" | "b">("a");
  const [step, setStep] = useState(-1);
  const [running, setRunning] = useState(false);
  const phases = side === "a"
    ? ["Server merender HTML lengkap", "Browser menerima HTML dan menampilkan konten"]
    : ["Server mengirim HTML kosong + bundle JS", "Browser mengunduh dan menjalankan JavaScript", "React merender konten di browser"];
  const lastStep = phases.length - 1;
  const contentReady = step >= lastStep;
  const finished = !running && contentReady;

  useEffect(() => {
    if (!running) return;
    const id = setTimeout(() => {
      if (step >= phases.length - 1) setRunning(false);
      else setStep(value => value + 1);
    }, 320);
    return () => clearTimeout(id);
  }, [running, step, phases.length]);

  function choose(next: "a" | "b") { setRunning(false); setSide(next); setStep(-1); }
  function reset() { setRunning(false); setSide("a"); setStep(-1); }
  function load() { setStep(0); setRunning(true); }

  return (
    <LabShell
      chip="Simulasi rendering"
      instruction="Klik Muat halaman. SSR: server mengirim HTML lengkap sehingga konten bisa tampil tanpa menunggu render JavaScript. CSR: browser menerima shell kosong lalu mengunduh dan menjalankan JS sebelum konten dirender."
      onReset={reset}
      note="Simulasi berjalan sekitar 1 detik. Pada aplikasi nyata, SSR dan CSR bisa digabung (misalnya Next.js) dan waktu tiap tahap bergantung jaringan serta ukuran bundle."
    >
      <SideChooser pair={pair} side={side} onChange={choose}>
        <button type="button" className="primary-button" onClick={load} disabled={running}>Muat halaman</button>
      </SideChooser>
      <div className="lab-stage fn-stage">
        <ol className="fn-ssr-timeline">
          {phases.map((phase, index) => (
            <li key={phase} className={`fn-ssr-step ${index === step ? "is-active" : ""} ${index < step || finished ? "is-done" : ""}`}>
              <span>{index + 1}</span>{phase}
            </li>
          ))}
        </ol>
        <div className="fn-ssr-content" aria-live="polite">
          {step < 0 ? <span>Konten belum dimuat.</span> : contentReady ? <><strong>Daftar istilah tampil</strong><code>Fade In · Slide In · FIFO</code></> : <><span className="cl-inline-spinner"/><span>Konten belum tersedia…</span></>}
        </div>
      </div>
      <LabStatus>
        {!running && step < 0
          ? side === "a" ? "SSR: server mengirim HTML yang sudah berisi konten." : "CSR: browser harus mengunduh dan menjalankan JavaScript sebelum konten muncul."
          : finished
            ? side === "a" ? "Selesai: HTML lengkap dari server langsung menampilkan konten di browser." : "Selesai: JavaScript dieksekusi lalu konten dirender di browser."
            : `Sedang berjalan: ${phases[Math.min(step, lastStep)]}.`}
      </LabStatus>
    </LabShell>
  );
}

export function Status401403Lab({ pair }: { pair: Pair }) {
  const [side, setSide] = useState<"a" | "b">("a");
  const [token, setToken] = useState("none");
  const [role, setRole] = useState("reader");
  const [result, setResult] = useState<{ code: number; label: string; explain: string } | null>(null);

  function choose(next: "a" | "b") {
    setSide(next); setResult(null); setRole("reader");
    setToken(next === "a" ? "none" : "valid");
  }
  function reset() { setSide("a"); setToken("none"); setRole("reader"); setResult(null); }
  function send() {
    if (token !== "valid") setResult({ code: 401, label: "401 Unauthorized", explain: "Kredensial tidak ada atau tidak valid. Klien perlu login/autentikasi." });
    else if (role !== "editor") setResult({ code: 403, label: "403 Forbidden", explain: "Identitas valid (Ayu), tetapi role reader tidak punya izin untuk menerbitkan." });
    else setResult({ code: 200, label: "200 OK", explain: "Token valid dan role editor boleh menerbitkan artikel." });
  }

  return (
    <LabShell
      chip="HTTP status & izin"
      instruction="Atur token dan role, lalu kirim request. 401 Unauthorized berarti kredensial belum valid; 403 Forbidden berarti identitas dikenali tetapi izinnya kurang."
      onReset={reset}
      note="401 meminta klien memperbaiki autentikasi; 403 memberitahukan bahwa izin tidak cukup meskipun pengguna sudah dikenali."
    >
      <SideChooser pair={pair} side={side} onChange={choose}>
        <button type="button" className="primary-button" onClick={send}>Kirim request</button>
      </SideChooser>
      <div className="fn-auth-controls">
        <label>Token akses
          <select value={token} aria-label="Token akses" onChange={e => { setToken(e.target.value); setResult(null); }}>
            <option value="none">Tidak ada / tidak valid</option><option value="valid">Valid (Ayu)</option>
          </select>
        </label>
        <label>Role pengguna
          <select value={role} aria-label="Role pengguna" onChange={e => { setRole(e.target.value); setResult(null); }}>
            <option value="reader">reader</option><option value="editor">editor</option>
          </select>
        </label>
      </div>
      <div className="lab-stage fn-stage">
        <div className="fn-code">POST /api/publish</div>
        <div className={`fn-status-card ${result ? (result.code === 200 ? "is-ok" : "is-error") : ""}`} aria-live="polite">
          {result ? (
            <><span>RESPONSE</span><strong className="fn-status-code">{result.label}</strong><p>{result.explain}</p></>
          ) : <><span>MENUNGGU REQUEST</span><strong>Belum dikirim</strong><p>Klik Kirim request untuk melihat status HTTP dan penjelasannya.</p></>}
        </div>
      </div>
      <LabStatus tone={result && result.code >= 400 ? "bad" : "neutral"}>
        {result ? result.explain : side === "a" ? "401 Unauthorized: server tidak mengenali atau tidak menerima kredensial pengguna." : "403 Forbidden: pengguna dikenali, tetapi tidak memiliki izin untuk aksi tersebut."}
      </LabStatus>
    </LabShell>
  );
}

export function PutPatchLab({ pair }: { pair: Pair }) {
  const initial = { name: "Fade In", category: "Motion", tags: ["ui", "css"] };
  const payload = { category: "Layout" };
  const [side, setSide] = useState<"a" | "b">("a");
  const [result, setResult] = useState<Record<string, unknown> | null>(null);

  function choose(next: "a" | "b") { setSide(next); setResult(null); }
  function reset() { setSide("a"); setResult(null); }
  function send() {
    if (side === "a") setResult({ category: "Layout" });
    else setResult({ ...initial, category: "Layout", tags: [...initial.tags] });
  }

  return (
    <LabShell
      chip="Method HTTP REST"
      instruction="Resource awal { name, category, tags } dikirimi payload parsial { category: 'Layout' }. PUT mengganti seluruh representasi sehingga field lain hilang; PATCH hanya mengubah field yang dikirim."
      onReset={reset}
      note="PUT bersifat replace penuh terhadap representasi resource di URL tersebut. PATCH dipakai untuk perubahan parsial."
    >
      <SideChooser pair={pair} side={side} onChange={choose}>
        <button type="button" className="primary-button" onClick={send}>{side === "a" ? "Kirim PUT" : "Kirim PATCH"}</button>
      </SideChooser>
      <div className="lab-stage fn-stage">
        <div className="fn-code">{side === "a" ? "PUT /api/terms/fade-in" : "PATCH /api/terms/fade-in"}{"\n"}{JSON.stringify(payload, null, 2)}</div>
        <div className="fn-output-grid">
          <div className="fn-card"><span>Resource sebelum</span><code>{JSON.stringify(initial, null, 2)}</code></div>
          <div className="fn-card"><span>Hasil setelah {side === "a" ? "PUT" : "PATCH"}</span><code className="fn-method-result">{result ? JSON.stringify(result, null, 2) : "—"}</code></div>
        </div>
      </div>
      <LabStatus>
        {result
          ? side === "a"
            ? "PUT: resource diganti seluruhnya menjadi { category: 'Layout' }; name dan tags hilang karena tidak ada di payload."
            : "PATCH: hanya category diubah menjadi 'Layout'; name 'Fade In' dan tags ['ui','css'] tetap."
          : side === "a" ? "PUT mengirim representasi lengkap; field yang tidak dikirim akan dianggap bagian dari penggantian." : "PATCH mengirim perubahan sebagian; field lain di resource dipertahankan."}
      </LabStatus>
    </LabShell>
  );
}
