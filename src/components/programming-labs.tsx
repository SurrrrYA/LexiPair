"use client";

import { useEffect, useRef, useState } from "react";
import type { Pair } from "@/lib/data";
import { LabShell, LabStatus, SideChooser } from "./lab-ui";

export function SyncAsyncLab({ pair }: { pair: Pair }) {
  const [side, setSide] = useState<"a" | "b">("a");
  const [phase, setPhase] = useState<"idle" | "loading" | "done">("idle");
  const [uiClicks, setUiClicks] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function clearTimer() {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  }
  useEffect(() => clearTimer, []);
  function choose(next: "a" | "b") {
    clearTimer();
    setSide(next);
    setPhase("idle");
    setUiClicks(0);
  }
  function run() {
    clearTimer();
    if (side === "a") {
      setPhase("done");
      return;
    }
    setPhase("loading");
    timer.current = setTimeout(() => {
      setPhase("done");
      timer.current = null;
    }, 900);
  }
  function reset() {
    clearTimer();
    setSide("a");
    setPhase("idle");
    setUiClicks(0);
  }

  return (
    <LabShell
      chip="Simulasi alur"
      instruction="Pilih Sync atau Async lalu klik Jalankan. Saat Async menunggu, tombol Klik UI saat menunggu tetap bisa menambah hitungan; Sync selesai seketika sebelum baris kode berikutnya."
      onReset={reset}
      note="Ini simulasi visual, bukan fetch jaringan nyata. Async contoh memakai timer 900 ms untuk menggambarkan respons yang datang kemudian."
    >
      <SideChooser pair={pair} side={side} onChange={choose}>
        <button type="button" className="primary-button" onClick={run} disabled={phase === "loading"}>{side === "a" ? "Jalankan sync" : "Jalankan async"}</button>
      </SideChooser>
      <div className="lab-stage sync-stage">
        <div className="sync-code">{side === "a" ? `const sum = 2 + 3;\nconsole.log(sum);` : `const data = await fetch('/api/terms');\nconsole.log(data);`}</div>
        <div className="sync-result" aria-live="polite">
          {side === "a" ? (
            phase === "done" ? <><span className="result-label">HASIL LANGSUNG</span><strong>5</strong><small>tersedia sebelum baris berikutnya</small></> : <><span className="result-label">MENUNGGU DIJALANKAN</span><strong>2 + 3 = ?</strong><small>klik Jalankan sync</small></>
          ) : phase === "loading" ? (
            <><span className="result-label">MENUNGGU RESPONS</span><div className="inline-spinner"/><small>timer 900 ms berjalan di latar</small></>
          ) : phase === "done" ? (
            <><span className="result-label">HASIL SETELAH MENUNGGU</span><strong>3 istilah</strong><small>daftar tampil setelah await selesai</small></>
          ) : (
            <><span className="result-label">BELUM DIMINTA</span><strong>fetch('/api/terms')</strong><small>klik Jalankan async</small></>
          )}
        </div>
      </div>
      <div className="sync-ui-test">
        <button type="button" className="secondary-button" onClick={() => setUiClicks(value => value + 1)}>Klik UI saat menunggu</button>
        <span>UI merespons: <b>{uiClicks}</b> klik</span>
      </div>
      <LabStatus>
        {side === "a"
          ? phase === "done" ? "Sync: 2 + 3 selesai langsung (5) sebelum alur berikutnya berjalan." : "Sync: operasi dijalankan berurutan; hasil tersedia segera."
          : phase === "loading" ? `Async: menunggu 900 ms; UI tetap hidup dan mencatat ${uiClicks} klik.`
            : phase === "done" ? `Async selesai: daftar tiba setelah menunggu; UI sempat mencatat ${uiClicks} klik.`
              : "Async: hasil belum ada sampai operasi selesai, tetapi alur lain tidak harus berhenti."}
      </LabStatus>
    </LabShell>
  );
}

export function MutableImmutableLab({ pair }: { pair: Pair }) {
  const pool = ["Scale Up", "Slide In", "Ease In"];
  const [side, setSide] = useState<"a" | "b">("a");
  const [mutableItems, setMutableItems] = useState(["Fade In"]);
  const [original, setOriginal] = useState(["Fade In"]);
  const [nextItems, setNextItems] = useState(["Fade In"]);

  const currentList = side === "a" ? mutableItems : nextItems;
  const nextItem = pool[currentList.length - 1];
  const canAdd = currentList.length <= pool.length;

  function add() {
    if (!nextItem) return;
    if (side === "a") setMutableItems(items => [...items, nextItem]);
    else setNextItems(items => [...items, nextItem]);
  }
  function reset() {
    setSide("a");
    setMutableItems(["Fade In"]);
    setOriginal(["Fade In"]);
    setNextItems(["Fade In"]);
  }
  function choose(next: "a" | "b") {
    setSide(next);
  }

  return (
    <LabShell
      chip="Referensi data"
      instruction="Pilih Mutable atau Immutable lalu tambahkan item. Mutable mengubah array yang sama sehingga alias ikut berubah; Immutable membuat array baru sehingga original tetap."
      onReset={reset}
      note="Contoh Immutable memakai spread [...items, newItem], bukan push pada array lama."
    >
      <SideChooser pair={pair} side={side} onChange={choose}>
        <button type="button" className="primary-button" onClick={add} disabled={!canAdd}>{nextItem ? `Tambah '${nextItem}'` : "Semua contoh sudah ditambahkan"}</button>
      </SideChooser>
      <div className="lab-stage data-stage">
        {side === "a" ? (
          <div className="data-columns">
            <div className="data-card"><span>items</span><code>[{mutableItems.map(item => `'${item}'`).join(", ")}]</code></div>
            <div className="data-card"><span>alias = items <i>referensi sama</i></span><code>[{mutableItems.map(item => `'${item}'`).join(", ")}]</code></div>
          </div>
        ) : (
          <div className="data-columns">
            <div className="data-card"><span>original <i>tidak berubah</i></span><code>[{original.map(item => `'${item}'`).join(", ")}]</code></div>
            <div className="data-card"><span>nextItems <i>referensi baru</i></span><code>[{nextItems.map(item => `'${item}'`).join(", ")}]</code></div>
          </div>
        )}
      </div>
      <LabStatus>
        {side === "a"
          ? `Mutable: push mengubah array yang sama; items dan alias sama-sama berisi ${mutableItems.length} item.`
          : `Immutable: nextItems berisi ${nextItems.length} item sebagai array baru; original tetap ${original.length} item.`}
      </LabStatus>
    </LabShell>
  );
}

export function CopyLab({ pair }: { pair: Pair }) {
  const [side, setSide] = useState<"a" | "b">("a");
  const [originalName, setOriginalName] = useState("Ayu");
  const [copyName, setCopyName] = useState("Ayu");

  function choose(next: "a" | "b") {
    setSide(next);
    setOriginalName("Ayu");
    setCopyName("Ayu");
  }
  function editCopy() {
    setCopyName("Bima");
    if (side === "a") setOriginalName("Bima");
  }
  function reset() {
    setSide("a");
    setOriginalName("Ayu");
    setCopyName("Ayu");
  }

  const edited = copyName === "Bima";
  return (
    <LabShell
      chip="Objek bersarang"
      instruction="Klik Ubah nama di salinan. Shallow copy berbagi objek profile bersarang, jadi original ikut berubah; Deep copy memiliki salinan bersarang sendiri, jadi original tetap."
      onReset={reset}
      note="Contoh shallow memakai {...original}; deep memakai structuredClone(original) untuk data yang didukung."
    >
      <SideChooser pair={pair} side={side} onChange={choose}>
        <button type="button" className="primary-button" onClick={editCopy} disabled={edited}>Ubah nama di salinan</button>
      </SideChooser>
      <div className="lab-stage copy-stage">
        <div className="copy-code">original = {"{ profile: { name: 'Ayu' } }"}</div>
        <div className="data-columns">
          <div className="data-card"><span>original.profile.name</span><strong className="profile-name">{originalName}</strong><small>profil asal</small></div>
          <div className="data-card"><span>copy.profile.name <i>{side === "a" ? "objek profile sama" : "objek profile terpisah"}</i></span><strong className="profile-name">{copyName}</strong><small>hasil salinan</small></div>
        </div>
      </div>
      <LabStatus tone={edited ? (side === "a" ? "warn" : "good") : "neutral"}>
        {!edited
          ? "Nama masih sama (Ayu). Ubah nama pada salinan untuk melihat apakah original ikut berubah."
          : side === "a"
            ? "Shallow Copy: copy.profile.name diubah menjadi Bima, dan original.profile.name ikut menjadi Bima karena objek bersarang dibagi."
            : "Deep Copy: copy.profile.name menjadi Bima, sedangkan original.profile.name tetap Ayu karena bersarang sudah dipisah."}
      </LabStatus>
    </LabShell>
  );
}

export function ClientServerLab({ pair }: { pair: Pair }) {
  const [side, setSide] = useState<"a" | "b">("a");
  const [localChanges, setLocalChanges] = useState(0);
  const [phase, setPhase] = useState<"idle" | "loading" | "done">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function clearTimer() {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  }
  useEffect(() => clearTimer, []);
  function choose(next: "a" | "b") {
    clearTimer();
    setSide(next);
    setPhase("idle");
    setLocalChanges(0);
  }
  function run() {
    if (side === "a") {
      setLocalChanges(value => value + 1);
      return;
    }
    if (phase === "loading") return;
    clearTimer();
    setPhase("loading");
    timer.current = setTimeout(() => {
      setPhase("done");
      timer.current = null;
    }, 700);
  }
  function reset() {
    clearTimer();
    setSide("a");
    setLocalChanges(0);
    setPhase("idle");
  }

  return (
    <LabShell
      chip="Browser vs server"
      instruction="Pilih Client Side atau Server Side. Client Side mengubah UI langsung di browser tanpa menghubungi server; Server Side memproses permintaan di server dan hanya mengirim hasil yang aman ke browser."
      onReset={reset}
      note="Simulasi 700 ms. Dalam aplikasi nyata, kode server tidak dikirim ke browser; browser hanya menerima respons API."
    >
      <SideChooser pair={pair} side={side} onChange={choose}>
        <button type="button" className="primary-button" onClick={run} disabled={side === "b" && phase === "loading"}>
          {side === "a" ? "Ubah teks di browser" : "Minta data dari server"}
        </button>
      </SideChooser>
      <div className="lab-stage cs-stage">
        <div className={`cs-box ${side === "a" ? "is-active" : ""}`}>
          <span className="cs-label">BROWSER · CLIENT</span>
          <strong>{side === "a" ? `Halo dari browser #${localChanges}` : phase === "done" ? "Menerima 3 istilah" : "Menunggu data…"}</strong>
          <small>{side === "a" ? "Perubahan DOM terjadi lokal." : phase === "done" ? "Data publik tampil di UI." : "Belum ada respons."}</small>
        </div>
        <div className="cs-arrow" aria-hidden="true">{side === "a" ? "DOM lokal" : "⇄ API"}</div>
        <div className={`cs-box ${side === "b" ? "is-active" : ""}`}>
          <span className="cs-label">SERVER</span>
          <strong>{side === "a" ? "Tidak dihubungi" : phase === "loading" ? "Mengakses database…" : phase === "done" ? "Mengirim: Fade In, FIFO, Padding" : "Siap menerima request"}</strong>
          <small>{side === "b" ? "Rahasia & API key tetap di server." : "Tidak ada request jaringan."}</small>
        </div>
      </div>
      <LabStatus>
        {side === "a"
          ? `Client Side: ${localChanges ? `teks browser berubah ${localChanges} kali` : "belum ada perubahan"}; tidak ada permintaan ke server.`
          : phase === "loading" ? "Server Side: server sedang memproses permintaan dan mengambil data dari database."
            : phase === "done" ? "Server Side: server mengirim data yang aman; rahasia dan query database tidak diekspos ke browser."
              : "Server Side: klik Minta data dari server untuk melihat proses di server."}
      </LabStatus>
    </LabShell>
  );
}

export function StackLab({ pair }: { pair: Pair }) {
  const [side, setSide] = useState<"a" | "b">("a");
  const [stack, setStack] = useState(["tulis", "format"]);
  const [nextStep, setNextStep] = useState(1);
  const [popped, setPopped] = useState<string | null>(null);

  function choose(next: "a" | "b") {
    setSide(next);
    setPopped(null);
  }
  function push() {
    if (stack.length >= 6) return;
    const label = nextStep === 1 ? "edit" : `edit ${nextStep}`;
    setStack(items => [...items, label]);
    setNextStep(value => value + 1);
    setPopped(null);
  }
  function pop() {
    if (!stack.length) return;
    const top = stack[stack.length - 1];
    setStack(items => items.slice(0, -1));
    setPopped(top);
  }
  function reset() {
    setSide("a");
    setStack(["tulis", "format"]);
    setNextStep(1);
    setPopped(null);
  }

  return (
    <LabShell
      chip="Operasi stack"
      instruction="Push menambah elemen ke ujung atas stack; Pop mengambil dan mengembalikan elemen paling atas. Pilih sisi lalu jalankan operasinya berulang kali."
      onReset={reset}
      note="Stack di sini vertikal: elemen paling atas adalah ujung yang dipakai Push dan Pop."
    >
      <SideChooser pair={pair} side={side} onChange={choose}>
        <button type="button" className="primary-button" onClick={side === "a" ? push : pop} disabled={side === "a" ? stack.length >= 6 : !stack.length}>
          {side === "a" ? "Push item baru" : "Pop elemen terakhir"}
        </button>
      </SideChooser>
      <div className="lab-stage stack-stage">
        <div className="stack-list" aria-label="Isi stack dari atas ke bawah">
          {stack.length ? [...stack].reverse().map((item, index) => (
            <div key={`${item}-${stack.length - index}`} className={`stack-item ${index === 0 ? "is-top" : ""}`}>
              {index === 0 && <span>TOP</span>}{item}
            </div>
          )) : <p className="stack-empty">Stack kosong. Push untuk menambah item.</p>}
        </div>
        <div className="stack-result">
          <span>Hasil Pop terakhir</span><strong>{popped ?? "—"}</strong>
          <small>Panjang stack: {stack.length}</small>
        </div>
      </div>
      <LabStatus>
        {side === "a"
          ? `Push menambahkan item di ujung atas; stack sekarang ${stack.length} elemen: [${stack.join(", ")}].`
          : popped ? `Pop mengembalikan '${popped}' dan menghapusnya dari ujung; sisa ${stack.length} elemen.` : "Pop mengambil elemen terakhir; klik Pop elemen terakhir untuk mencoba."}
      </LabStatus>
    </LabShell>
  );
}

export function TransformLab({ pair }: { pair: Pair }) {
  const terms = [
    { name: "Fade In", demo: true },
    { name: "FIFO", demo: true },
    { name: "Sync", demo: false },
    { name: "Slide In", demo: true },
  ];
  const [side, setSide] = useState<"a" | "b">("a");
  const [ran, setRan] = useState(false);

  function choose(next: "a" | "b") {
    setSide(next);
    setRan(false);
  }
  function run() { setRan(true); }
  function reset() {
    setSide("a");
    setRan(false);
  }

  const mapped = terms.map(term => term.name.toUpperCase());
  const filtered = terms.filter(term => term.demo);

  return (
    <LabShell
      chip="Array method"
      instruction="Pilih Map atau Filter lalu klik Jalankan. Map mengubah setiap elemen menjadi bentuk baru (nama huruf besar); Filter memilih elemen yang lolos syarat demo tanpa mengubah bentuknya."
      onReset={reset}
      note="Data awal memiliki 4 istilah; 3 di antaranya punya demo interaktif."
    >
      <SideChooser pair={pair} side={side} onChange={choose}>
        <button type="button" className="primary-button" onClick={run}>{side === "a" ? "Jalankan map" : "Jalankan filter"}</button>
      </SideChooser>
      <div className="lab-stage transform-stage">
        <div className="original-array">
          <span>DATA ASLI · 4 item</span>
          <div className="array-chips">{terms.map(term => <code key={term.name}>{term.name}{term.demo ? " ✓" : ""}</code>)}</div>
        </div>
        <div className="transform-arrow">↓ {side === "a" ? "map(term => term.name.toUpperCase())" : "filter(term => term.demo)"}</div>
        <div className="result-array" aria-live="polite">
          <span>HASIL · {ran ? (side === "a" ? mapped.length : filtered.length) : 0} item</span>
          {!ran ? <p>Klik tombol jalankan untuk melihat hasil.</p> : side === "a" ? (
            <div className="array-chips">{mapped.map(name => <code key={name}>{name}</code>)}</div>
          ) : (
            <div className="array-chips">{filtered.map(term => <code key={term.name}>{term.name} · demo: true</code>)}</div>
          )}
        </div>
      </div>
      <LabStatus>
        {!ran
          ? "Belum dijalankan. Map akan mengubah semua elemen; Filter akan memilih yang cocok."
          : side === "a"
            ? "Map: 4 item → 4 nama huruf besar. Jumlah tetap, bentuk setiap elemen berubah."
            : "Filter: 4 item → 3 item dengan demo: true. Item yang lolos tetap mempertahankan objek asalnya."}
      </LabStatus>
    </LabShell>
  );
}

export function DeleteLab({ pair }: { pair: Pair }) {
  const initialRows = [
    { id: 1, name: "Fade In", category: "Motion" },
    { id: 2, name: "FIFO", category: "Programming" },
    { id: 3, name: "Padding", category: "Layout" },
  ];
  const [side, setSide] = useState<"a" | "b">("a");
  const [softDeleted, setSoftDeleted] = useState<number[]>([]);
  const [hardRows, setHardRows] = useState(initialRows);

  function toggleSoft(id: number) {
    setSoftDeleted(ids => ids.includes(id) ? ids.filter(x => x !== id) : [...ids, id]);
  }
  function hardDelete(id: number) {
    setHardRows(rows => rows.filter(row => row.id !== id));
  }
  function reset() {
    setSide("a");
    setSoftDeleted([]);
    setHardRows(initialRows);
  }

  return (
    <LabShell
      chip="Tabel data"
      instruction="Pilih Soft Delete atau Hard Delete lalu gunakan tombol pada baris tabel. Soft Delete mempertahankan baris dengan penanda deleted_at; Hard Delete membuang baris dari penyimpanan aktif."
      onReset={reset}
      note="Simulasi tabel. Pada database nyata, SOFT delete perlu disaring di query katalog (deleted_at IS NULL)."
    >
      <SideChooser pair={pair} side={side} onChange={setSide} />
      <div className="lab-stage delete-stage">
        <div className="delete-table-head"><span>id</span><span>istilah</span><span>status</span><span>aksi</span></div>
        {side === "a" ? initialRows.map(row => {
          const deleted = softDeleted.includes(row.id);
          return (
            <div key={row.id} className={`delete-row ${deleted ? "is-deleted" : ""}`}>
              <span>{row.id}</span><strong>{row.name}</strong>
              <span>{deleted ? "deleted_at tercatat" : "aktif"}</span>
              <button type="button" className="secondary-button compact" onClick={() => toggleSoft(row.id)}>{deleted ? "Pulihkan" : "Tandai dihapus"}</button>
            </div>
          );
        }) : hardRows.length ? hardRows.map(row => (
          <div key={row.id} className="delete-row">
            <span>{row.id}</span><strong>{row.name}</strong><span>aktif</span>
            <button type="button" className="secondary-button compact" onClick={() => hardDelete(row.id)}>Hapus permanen</button>
          </div>
        )) : <p className="delete-empty">Tabel aktif kosong. Tidak ada baris untuk ditampilkan.</p>}
      </div>
      <LabStatus>
        {side === "a"
          ? `Soft Delete: ${initialRows.length} baris tetap ada; ${softDeleted.length} ditandai terhapus dan bisa dipulihkan.`
          : `Hard Delete: ${hardRows.length} dari ${initialRows.length} baris tersisa di tabel aktif; baris yang dihapus tidak bisa dipulihkan di sini.`}
      </LabStatus>
    </LabShell>
  );
}
