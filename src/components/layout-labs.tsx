"use client";

import { useEffect, useRef, useState } from "react";
import type { Pair } from "@/lib/data";
import { LabShell, LabStatus, SideChooser } from "./lab-ui";

const LANDSCAPE = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="400" height="200" viewBox="0 0 400 200">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#bcd7ff"/><stop offset="1" stop-color="#f6e4c8"/>
    </linearGradient>
  </defs>
  <rect width="400" height="200" fill="url(#sky)"/>
  <circle cx="315" cy="57" r="27" fill="#ffd166"/>
  <path d="M0 165 L95 75 L180 160 L250 95 L400 175 L400 200 L0 200Z" fill="#6b8fc7"/>
  <path d="M0 180 L120 120 L220 180 L310 135 L400 185 L400 200 L0 200Z" fill="#3f6da8"/>
  <rect y="180" width="400" height="20" fill="#2f578c"/>
  <text x="14" y="26" font-family="Arial, sans-serif" font-size="14" fill="#24406b">Lanskap 400 × 200</text>
</svg>`)}`;

export function FitFillLab({ pair }: { pair: Pair }) {
  const [side, setSide] = useState<"a" | "b">("a");
  const [frameWidth, setFrameWidth] = useState(140);

  function reset() {
    setSide("a");
    setFrameWidth(140);
  }

  return (
    <LabShell
      chip="Gambar nyata"
      instruction="Geser lebar bingkai. Fit (contain) menampilkan seluruh lanskap dan menyisakan ruang; Fill (cover) memenuhi bingkai dan memotong sisi gambar bila perlu."
      onReset={reset}
      note="Fill di sini adalah object-fit: cover (mengisi bingkai tanpa meregangkan rasio), bukan object-fit: fill."
    >
      <SideChooser pair={pair} side={side} onChange={setSide} />
      <label className="lab-slider">Lebar bingkai
        <input type="range" min="110" max="300" step="10" value={frameWidth} onChange={e => setFrameWidth(Number(e.target.value))} aria-label="Lebar bingkai"/>
        <output>{frameWidth}px</output>
      </label>
      <div className="lab-stage fit-stage">
        <div className="fit-frame" style={{ width: `${frameWidth}px`, height: 170 }}>
          <img src={LANDSCAPE} alt="Ilustrasi lanskap 400 × 200" style={{ objectFit: side === "a" ? "contain" : "cover" }} />
        </div>
        <span className="fit-size">Bingkai {frameWidth} × 170</span>
      </div>
      <LabStatus>
        {side === "a"
          ? "Fit (contain): seluruh gambar 400 × 200 terlihat dengan rasio tetap; sisi kosong mengisi bingkai."
          : "Fill (cover): gambar memenuhi seluruh bingkai; saat bingkai lebih sempit dari rasio 2:1, sisi kiri dan kanan terpotong."}
      </LabStatus>
    </LabShell>
  );
}

export function PositionLab({ pair }: { pair: Pair }) {
  const [side, setSide] = useState<"a" | "b">("a");
  const [offset, setOffset] = useState(12);

  function reset() {
    setSide("a");
    setOffset(12);
  }

  return (
    <LabShell
      chip="Position CSS"
      instruction="Geser offset lalu bandingkan posisi badge. Absolute keluar dari aliran dan menempel pada sudut kartu; Relative tetap punya ruang asal lalu bergeser dari posisi normalnya."
      onReset={reset}
      note="Kartu memakai position: relative sebagai containing block untuk badge absolute."
    >
      <SideChooser pair={pair} side={side} onChange={setSide} />
      <label className="lab-slider">Offset posisi
        <input type="range" min="0" max="40" value={offset} onChange={e => setOffset(Number(e.target.value))} aria-label="Offset posisi"/>
        <output>{offset}px</output>
      </label>
      <div className="lab-stage position-stage">
        <div className="position-card">
          <div className="position-card-head"><strong>Kartu Produk</strong><span>Konten utama</span></div>
          {side === "a" ? (
            <span className="position-badge position-abs" style={{ top: offset / 2, right: offset / 2 }}>Baru</span>
          ) : (
            <div className="position-relative-row">
              <span className="position-origin" aria-hidden="true">asal</span>
              <span className="position-badge position-rel" style={{ top: offset / 2, left: offset / 2 }}>Baru</span>
            </div>
          )}
          <div className="position-card-foot">Teks di bawah badge</div>
        </div>
      </div>
      <LabStatus>
        {side === "a"
          ? `Absolute: badge digeser ${offset}px dari sudut kartu tanpa mengambil ruang; teks di bawah tidak ikut bergeser.`
          : `Relative: badge tetap memiliki slot asal di aliran, lalu bergeser ${offset}px dari posisi normalnya.`}
      </LabStatus>
    </LabShell>
  );
}

export function FlexGridLab({ pair }: { pair: Pair }) {
  const [side, setSide] = useState<"a" | "b">("a");
  const [width, setWidth] = useState(300);
  const [count, setCount] = useState(6);

  function reset() {
    setSide("a");
    setWidth(300);
    setCount(6);
  }

  return (
    <LabShell
      chip="Layout real"
      instruction="Ubah lebar wadah dan jumlah kartu. Flex mengalir dalam satu dimensi dan membungkus; Grid menempatkan kartu pada tiga track kolom yang konsisten."
      onReset={reset}
      note="Contoh Grid memakai repeat(3, 1fr); contoh Flex memakai flex-wrap: wrap dengan item yang melebar mengisi baris."
    >
      <SideChooser pair={pair} side={side} onChange={setSide} />
      <div className="lab-controls-row">
        <label className="lab-slider">Lebar wadah
          <input type="range" min="180" max="420" step="10" value={width} onChange={e => setWidth(Number(e.target.value))} aria-label="Lebar wadah"/>
          <output>{width}px</output>
        </label>
        <label className="lab-slider">Jumlah kartu
          <input type="range" min="3" max="8" value={count} onChange={e => setCount(Number(e.target.value))} aria-label="Jumlah kartu"/>
          <output>{count}</output>
        </label>
      </div>
      <div className="lab-stage arrangement-stage">
        <div className="arrange-scroll">
          <div className={`arrange-frame ${side === "a" ? "arrange-flex" : "arrange-grid"}`} style={{ width }}>
            {Array.from({ length: count }, (_, i) => <div key={i} className="arrange-item">{i + 1}</div>)}
          </div>
        </div>
      </div>
      <LabStatus>
        {side === "a"
          ? `Flex: ${count} kartu mengisi satu baris, menyusut/melebar, lalu membungkus ketika wadah ${width}px tidak cukup.`
          : `Grid: ${count} kartu mengikuti 3 kolom tetap; setiap kolom berbagi ruang wadah ${width}px.`}
      </LabStatus>
    </LabShell>
  );
}

export function StickyFixedLab({ pair }: { pair: Pair }) {
  const [side, setSide] = useState<"a" | "b">("a");
  const [scroll, setScroll] = useState(0);
  const viewport = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (viewport.current && viewport.current.scrollTop !== scroll) viewport.current.scrollTop = scroll;
  }, [scroll, side]);

  function choose(next: "a" | "b") {
    setSide(next);
    setScroll(0);
  }
  function reset() {
    setSide("a");
    setScroll(0);
  }

  return (
    <LabShell
      chip="Scroll pratinjau"
      instruction="Geser posisi scroll di dalam pratinjau. Fixed tetap menempel pada bingkai layar; Sticky menempel selama area section-nya masih terlihat, lalu ikut keluar saat batas section habis."
      onReset={reset}
      note="Fixed mengacu pada viewport (di sini bingkai pratinjau), sedangkan Sticky mengacu pada area scroll dan dibatasi elemen induknya."
    >
      <SideChooser pair={pair} side={side} onChange={choose} />
      <label className="lab-slider">Posisi scroll
        <input type="range" min="0" max="300" value={scroll} onChange={e => setScroll(Number(e.target.value))} aria-label="Posisi scroll"/>
        <output>{scroll}px</output>
      </label>
      <div className="lab-stage sticky-stage">
        <div className="sticky-frame">
          {side === "a" && <div className="fixed-pin">📌 Bantuan tetap</div>}
          <div className="sticky-viewport" ref={viewport} onScroll={e => setScroll(Math.round(e.currentTarget.scrollTop))}>
            <div className="scroll-content">
              <div className="scroll-intro"><b>Area awal</b><span>Scroll ke bawah untuk melihat perilaku elemen.</span></div>
              <div className="sticky-section">
                {side === "b" && <div className="sticky-pin">📌 Header bagian</div>}
                <p>Isi section pertama</p><p>Baris konten yang ikut bergulir.</p><p>Sticky hanya menempel di dalam batas section ini.</p>
              </div>
              <div className="scroll-after"><b>Bagian setelah section</b><p>Di sini header Sticky sudah tidak menempel lagi karena section induknya berakhir.</p></div>
            </div>
          </div>
          <div className="scroll-meter"><span>scroll {scroll}px</span></div>
        </div>
      </div>
      <LabStatus>
        {side === "a"
          ? `Fixed: pin bantuan tetap berada di sudut atas bingkai meskipun konten bergulir ${scroll}px.`
          : scroll === 0
            ? "Sticky: header berada di posisi normalnya sampai mencapai top: 0."
            : scroll < 255
              ? `Sticky: header menempel di top: 0 karena section-nya masih melewati area scroll (${scroll}px).`
              : "Sticky: batas section sudah lewat, jadi header terdorong keluar meskipun masih di dalam bingkai."}
      </LabStatus>
    </LabShell>
  );
}

export function WidthMaxLab({ pair }: { pair: Pair }) {
  const [side, setSide] = useState<"a" | "b">("a");
  const [containerWidth, setContainerWidth] = useState(320);
  const maxWidth = 320;
  const innerAvailable = containerWidth - 24;
  const actualWidth = side === "a" ? 160 : Math.min(innerAvailable, maxWidth);

  function reset() {
    setSide("a");
    setContainerWidth(320);
  }

  return (
    <LabShell
      chip="Ukuran responsif"
      instruction="Geser lebar container. Width mempertahankan lebar yang diminta; Max Width membuat elemen selebar 100% container sampai mencapai batas maksimumnya."
      onReset={reset}
      note="Container memakai padding 12px sehingga ruang dalam yang tersedia = lebar container − 24px."
    >
      <SideChooser pair={pair} side={side} onChange={setSide} />
      <label className="lab-slider">Lebar container
        <input type="range" min="220" max="460" step="10" value={containerWidth} onChange={e => setContainerWidth(Number(e.target.value))} aria-label="Lebar container"/>
        <output>{containerWidth}px</output>
      </label>
      <div className="lab-stage width-stage">
        <div className="width-container" style={{ width: containerWidth }}>
          <div className="width-card" style={side === "a" ? { width: 160 } : { width: "100%", maxWidth: 320 }}>
            <strong>Kartu istilah</strong><span>Aktual: {actualWidth}px</span>
          </div>
        </div>
      </div>
      <LabStatus>
        {side === "a"
          ? `Width: kartu meminta width: 160px → aktual ${actualWidth}px meskipun container ${containerWidth}px.`
          : `Max Width: width: 100% dibatasi max-width: 320px → aktual ${actualWidth}px di container ${containerWidth}px.`}
      </LabStatus>
    </LabShell>
  );
}
