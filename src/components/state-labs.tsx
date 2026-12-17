"use client";

import { useEffect, useRef, useState } from "react";
import type { Pair } from "@/lib/data";
import { LabShell, LabStatus, SideChooser } from "./lab-ui";

export function LifecycleLab({ pair }: { pair: Pair }) {
  const [side, setSide] = useState<"a" | "b">("a");
  const [mounted, setMounted] = useState(true);
  const [event, setEvent] = useState("Komponen dipasang pertama kali.");

  function choose(next: "a" | "b") {
    setSide(next);
    if (next === "a") {
      setMounted(true);
      setEvent("mount(): komponen masuk pohon render dan effect berjalan.");
    } else {
      setMounted(false);
      setEvent("unmount(): cleanup effect berjalan dan subscription dihentikan.");
    }
  }
  function toggle() {
    if (mounted) {
      setMounted(false);
      setSide("b");
      setEvent("unmount(): komponen dilepas dari pohon render; cleanup dijalankan.");
    } else {
      setMounted(true);
      setSide("a");
      setEvent("mount(): komponen dipasang kembali; effect berjalan.");
    }
  }
  function reset() {
    setSide("a");
    setMounted(true);
    setEvent("Komponen dipasang pertama kali.");
  }

  return (
    <LabShell
      chip="Lifecycle React"
      instruction="Pilih Mount atau Unmount, atau tekan tombol untuk memasang/melepas panel. Perhatikan apakah panel masih ada di pohon render dan kapan cleanup dipanggil."
      onReset={reset}
      note="Dalam React, cleanup adalah fungsi return dari useEffect yang dijalankan saat komponen dilepas atau effect dijalankan ulang."
    >
      <SideChooser pair={pair} side={side} onChange={choose}>
        <button type="button" className="primary-button" onClick={toggle}>{mounted ? "Lepas komponen" : "Pasang komponen"}</button>
      </SideChooser>
      <div className="lab-stage lifecycle-stage">
        {mounted ? (
          <div className="lifecycle-panel">
            <div className="lifecycle-panel-head"><span className="live-dot"/> Panel chat terpasang</div>
            <p>Assalamualaikum! Ada yang bisa dibantu?</p>
            <small>subscription pesan: <b>aktif</b> · cleanup belum dipanggil</small>
          </div>
        ) : (
          <div className="lifecycle-empty"><span>∅</span><strong>Komponen tidak ada di pohon render</strong><small>Cleanup sudah dijalankan saat unmount.</small></div>
        )}
      </div>
      <LabStatus tone={event.startsWith("unmount") ? "warn" : "good"}>{event}</LabStatus>
    </LabShell>
  );
}

export function PointerLab({ pair }: { pair: Pair }) {
  const [side, setSide] = useState<"a" | "b">("a");
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const target = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (side === "a") {
      setFocused(false);
      target.current?.blur();
    } else {
      setHovered(false);
    }
  }, [side]);

  function choose(next: "a" | "b") {
    if (next === "b") target.current?.blur();
    setHovered(false);
    setFocused(false);
    setSide(next);
  }
  function simulate() {
    if (side === "a") setHovered(true);
    else target.current?.focus();
  }
  function reset() {
    setSide("a");
    setHovered(false);
    setFocused(false);
    target.current?.blur();
  }

  return (
    <LabShell
      chip="Interaksi real"
      instruction="Pilih Hover atau Focus. Hover bereaksi pada posisi pointer; Focus bereaksi saat tombol menjadi target input, termasuk dari keyboard. Kamu juga bisa langsung mencoba tombol Simpan."
      onReset={reset}
      note="Pada CSS nyata, hover memakai :hover dan focus keyboard biasanya memakai :focus-visible."
    >
      <SideChooser pair={pair} side={side} onChange={choose}>
        <button type="button" className="primary-button" onClick={simulate}>{side === "a" ? "Simulasikan hover" : "Fokuskan tombol"}</button>
      </SideChooser>
      <div className="lab-stage pointer-stage">
        <button
          type="button"
          ref={target}
          className={`pointer-target ${hovered ? "is-hovered" : ""} ${focused ? "is-focused" : ""}`}
          onMouseEnter={() => { if (side === "a") setHovered(true); }}
          onMouseLeave={() => { if (side === "a") setHovered(false); }}
          onFocus={() => { if (side === "b") setFocused(true); }}
          onBlur={() => setFocused(false)}
        >Simpan</button>
        <div className="pointer-legend">
          <span className={hovered ? "on" : ""}>hover: {hovered ? "aktif" : "tidak"}</span>
          <span className={focused ? "on" : ""}>focus: {focused ? "aktif" : "tidak"}</span>
        </div>
      </div>
      <LabStatus tone={hovered || focused ? "good" : "neutral"}>
        {side === "a"
          ? hovered ? "Hover aktif: latar tombol berubah saat pointer berada di atasnya."
            : "Hover belum aktif. Arahkan pointer ke tombol Simpan atau klik Simulasikan hover."
          : focused ? "Focus aktif: tombol menjadi target keyboard dan menampilkan outline."
            : "Focus belum aktif. Klik Fokuskan tombol atau tekan Tab sampai tombol Simpan terpilih."}
      </LabStatus>
    </LabShell>
  );
}

export function LoadingLab({ pair }: { pair: Pair }) {
  const [side, setSide] = useState<"a" | "b">("a");
  const [phase, setPhase] = useState<"idle" | "loading" | "done">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function stopTimer() {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  }
  useEffect(() => stopTimer, []);
  function start() {
    stopTimer();
    setPhase("loading");
    timer.current = setTimeout(() => {
      setPhase("done");
      timer.current = null;
    }, 1400);
  }
  function finish() {
    stopTimer();
    setPhase("done");
  }
  function choose(next: "a" | "b") {
    setSide(next);
  }
  function reset() {
    stopTimer();
    setSide("a");
    setPhase("idle");
  }

  return (
    <LabShell
      chip="Loading state"
      instruction="Klik Mulai memuat untuk melihat indikator selama konten dimuat. Skeleton meniru bentuk judul dan paragraf; Spinner hanya menandai proses yang berjalan."
      onReset={reset}
      note="Contoh memakai timer 1,4 detik untuk simulasi. Kamu juga bisa menekan Selesaikan sekarang untuk langsung melihat konten."
    >
      <SideChooser pair={pair} side={side} onChange={choose}>
        {phase === "loading"
          ? <button type="button" className="primary-button" onClick={finish}>Selesaikan sekarang</button>
          : <button type="button" className="primary-button" onClick={start}>Mulai memuat</button>}
      </SideChooser>
      <div className="lab-stage loading-stage">
        {phase === "loading" ? (
          side === "a" ? (
            <div className="skeleton-card" role="status" aria-label="Skeleton sedang memuat">
              <div className="skeleton-thumb"/>
              <div className="skeleton-body">
                <span/><span/><span/>
              </div>
            </div>
          ) : (
            <div className="spinner-card" role="status" aria-label="Spinner sedang memuat">
              <div className="spinner-ring"/><span>Memuat daftar istilah…</span>
            </div>
          )
        ) : (
          <div className="loaded-card">
            <span className="loaded-kicker">KONTEN {phase === "done" ? "SELESAI DIMUAT" : "SIAP"}</span>
            <strong>Cara kerja LexiPair</strong>
            <p>Setiap istilah punya contoh dan demo supaya perbedaannya mudah dipahami.</p>
          </div>
        )}
      </div>
      <LabStatus>
        {phase === "loading"
          ? side === "a" ? "Skeleton: placeholder membentuk perkiraan layout konten yang akan hadir." : "Spinner: indikator berputar terus tanpa memperlihatkan bentuk konten."
          : phase === "done" ? "Konten selesai dimuat. Klik Mulai memuat untuk mengulang."
            : "Belum memuat. Klik Mulai memuat untuk mencoba indikator."}
      </LabStatus>
    </LabShell>
  );
}

export function ThemeLab({ pair }: { pair: Pair }) {
  const [side, setSide] = useState<"a" | "b">("a");
  const [applied, setApplied] = useState("");

  function choose(next: "a" | "b") {
    setSide(next);
    setApplied("");
  }
  function apply() {
    const theme = side === "a" ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    try { window.localStorage.setItem("lexipair-theme", theme); } catch { /* ignore */ }
    window.dispatchEvent(new Event("lexipair-theme-change"));
    setApplied(`Tema ${side === "a" ? "terang" : "gelap"} diterapkan ke seluruh halaman dan disimpan.`);
  }
  function reset() {
    setSide("a");
    setApplied("");
  }

  return (
    <LabShell
      chip="Tema halaman"
      instruction="Pilih Light atau Dark untuk membandingkan permukaan dan teks pada kartu pratinjau. Klik Terapkan ke halaman untuk benar-benar mengganti tema LexiPair."
      onReset={reset}
      note="Tombol tema di header dan demo ini memakai preferensi yang sama, jadi pilihanmu bertahan setelah refresh."
    >
      <SideChooser pair={pair} side={side} onChange={choose}>
        <button type="button" className="primary-button" onClick={apply}>Terapkan ke halaman</button>
      </SideChooser>
      <div className="lab-stage theme-stage">
        <div className={`theme-preview theme-preview-${side === "a" ? "light" : "dark"}`}>
          <div className="theme-preview-bar"><span>{side === "a" ? "Light Mode" : "Dark Mode"}</span><i>{side === "a" ? "☀" : "☾"}</i></div>
          <strong>Kartu istilah</strong>
          <p>Permukaan dan teks yang nyaman dibaca.</p>
          <span className="theme-preview-button">Contoh tombol</span>
        </div>
      </div>
      <LabStatus tone={applied ? "good" : "neutral"}>
        {applied || (side === "a"
          ? "Light Mode: permukaan terang dan teks gelap untuk lingkungan bercahaya."
          : "Dark Mode: permukaan gelap dengan teks terang untuk mengurangi silau.")}
      </LabStatus>
    </LabShell>
  );
}
