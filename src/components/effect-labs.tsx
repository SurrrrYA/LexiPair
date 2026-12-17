"use client";

import { useState } from "react";
import type { Pair } from "@/lib/data";
import { LabShell, LabStatus, SideChooser } from "./lab-ui";

export function TransitionLab({ pair }: { pair: Pair }) {
  const [side, setSide] = useState<"a" | "b">("a");
  const [active, setActive] = useState(false);
  const [run, setRun] = useState(0);

  function choose(next: "a" | "b") { setSide(next); setActive(false); setRun(0); }
  function reset() { setSide("a"); setActive(false); setRun(0); }
  function act() {
    if (side === "a") setActive(value => !value);
    else setRun(value => value + 1);
  }

  return (
    <LabShell
      chip="CSS transition & keyframes"
      instruction="Pilih Transition atau Animation. Transition menghaluskan perubahan dua state; Animation menjalankan keyframe multi-tahap dan kembali ke awal."
      onReset={reset}
      note="Transition butuh perubahan nilai properti; Animation menjalankan @keyframes yang sudah didefinisikan."
    >
      <SideChooser pair={pair} side={side} onChange={choose}>
        <button type="button" className="primary-button" onClick={act}>{side === "a" ? (active ? "Kembali ke state awal" : "Ubah state") : "Putar animasi"}</button>
      </SideChooser>
      <div className="lab-stage fx-stage">
        <span className="fx-stage-label">{side === "a" ? "2 state: normal ↔ aktif" : "3 keyframe: awal → tengah → akhir"}</span>
        <div className="fx-lane">
          {side === "a" ? (
            <div className={`fx-box fx-transition ${active ? "is-active" : ""}`}>State</div>
          ) : (
            <div key={run} className={`fx-box ${run > 0 ? "fx-anim-run" : ""}`}>Keyframe</div>
          )}
        </div>
      </div>
      <LabStatus>
        {side === "a"
          ? active ? "Transition: properti berubah dari state normal ke aktif dan diinterpolasi halus selama 500 ms." : "Transition menunggu perubahan state. Klik Ubah state untuk melihat transisi."
          : run > 0 ? "Animation: keyframe berjalan dari awal ke tengah lalu kembali ke akhir, lalu selesai." : "Animation siap. Klik Putar animasi untuk menjalankan @keyframes."}
      </LabStatus>
    </LabShell>
  );
}

export function DurationDelayLab({ pair }: { pair: Pair }) {
  const [side, setSide] = useState<"a" | "b">("a");
  const [duration, setDuration] = useState(600);
  const [delay, setDelay] = useState(300);
  const [run, setRun] = useState(0);

  function choose(next: "a" | "b") { setSide(next); setRun(0); }
  function reset() { setSide("a"); setDuration(600); setDelay(300); setRun(0); }

  return (
    <LabShell
      chip="Timing animasi"
      instruction="Pilih Duration untuk mengubah lama gerak, atau Delay untuk mengubah waktu tunggu sebelum gerak dimulai."
      onReset={reset}
      note="Total waktu hingga animasi selesai = delay + duration. Delay tidak memperlambat gerakan."
    >
      <SideChooser pair={pair} side={side} onChange={choose}>
        <button type="button" className="primary-button" onClick={() => setRun(value => value + 1)}>Putar</button>
      </SideChooser>
      <label className="lab-slider">
        {side === "a" ? "Durasi (ms)" : "Delay (ms)"}
        <input
          type="range"
          min={side === "a" ? 200 : 0}
          max={side === "a" ? 1200 : 600}
          step="100"
          value={side === "a" ? duration : delay}
          onChange={e => { if (side === "a") setDuration(Number(e.target.value)); else setDelay(Number(e.target.value)); setRun(0); }}
          aria-label={side === "a" ? "Durasi (ms)" : "Delay (ms)"}
        />
        <output>{side === "a" ? `${duration} ms` : `${delay} ms`}</output>
      </label>
      <div className="lab-stage fx-stage">
        <div className="fx-lane">
          <div
            key={`${run}-${side}-${duration}-${delay}`}
            className={`fx-duration-dot ${run > 0 ? "fx-duration-run" : ""}`}
            style={side === "a" ? { animationDuration: `${duration}ms`, animationDelay: "0ms" } : { animationDuration: "600ms", animationDelay: `${delay}ms` }}
          >●</div>
        </div>
      </div>
      <LabStatus>
        {side === "a"
          ? `Duration ${duration} ms: bola bergerak dari awal ke akhir selama ${duration} ms tanpa menunggu.`
          : `Delay ${delay} ms: bola diam ${delay} ms terlebih dahulu, lalu bergerak selama 600 ms.`}
      </LabStatus>
    </LabShell>
  );
}

export function AlternateLab({ pair }: { pair: Pair }) {
  const [side, setSide] = useState<"a" | "b">("a");
  const [iterations, setIterations] = useState(2);
  const [run, setRun] = useState(0);

  function choose(next: "a" | "b") { setSide(next); setRun(0); }
  function reset() { setSide("a"); setIterations(2); setRun(0); }

  return (
    <LabShell
      chip="animation-direction"
      instruction="Putar indikator dua kali. Normal selalu mengulang dari kiri ke kanan; Alternate berjalan maju lalu mundur pada iterasi berikutnya."
      onReset={reset}
      note="Contoh memakai animation-duration 900 ms. Alternate cocok untuk efek bolak-balik; Normal cocok untuk loop yang selalu mulai dari awal."
    >
      <SideChooser pair={pair} side={side} onChange={choose}>
        <button type="button" className="primary-button" onClick={() => setRun(value => value + 1)}>Putar</button>
      </SideChooser>
      <label className="lab-slider">Iterasi
        <input type="range" min="1" max="4" value={iterations} onChange={e => { setIterations(Number(e.target.value)); setRun(0); }} aria-label="Iterasi"/>
        <output>{iterations}×</output>
      </label>
      <div className="lab-stage fx-stage">
        <div className="fx-alt-track">
          <div
            key={`${run}-${side}-${iterations}`}
            className={`fx-alt-dot ${run > 0 ? "fx-alt-run" : ""}`}
            style={{ animationDirection: side === "a" ? "normal" : "alternate", animationIterationCount: iterations }}
          />
        </div>
        <span className="fx-axis-label">{side === "a" ? "0% → 100% | ulang dari 0%" : "0% → 100% → 0% → …"}</span>
      </div>
      <LabStatus>
        {side === "a"
          ? `Normal: ${iterations} iterasi selalu maju 0% → 100%, lalu melompat kembali ke awal pada iterasi berikutnya.`
          : `Alternate: iterasi ganjil maju 0% → 100%, iterasi genap berjalan mundur 100% → 0% selama ${iterations} iterasi.`}
      </LabStatus>
    </LabShell>
  );
}

export function BezierStepsLab({ pair }: { pair: Pair }) {
  const [side, setSide] = useState<"a" | "b">("a");
  const [steps, setSteps] = useState(5);
  const [run, setRun] = useState(0);

  function choose(next: "a" | "b") { setSide(next); setRun(0); }
  function reset() { setSide("a"); setSteps(5); setRun(0); }

  return (
    <LabShell
      chip="Timing function"
      instruction="Bandingkan Cubic Bezier yang menghitung gerak halus dengan Steps yang memindahkan objek dalam beberapa lompatan tetap."
      onReset={reset}
      note="Kurva cubic-bezier(.34,1.56,.64,1) memiliki overshoot: objek melewati target sedikit lalu kembali. Steps(5) membagi perjalanan menjadi 5 posisi diskret."
    >
      <SideChooser pair={pair} side={side} onChange={choose}>
        <button type="button" className="primary-button" onClick={() => setRun(value => value + 1)}>Putar</button>
      </SideChooser>
      {side === "b" ? (
        <label className="lab-slider">Jumlah langkah
          <input type="range" min="2" max="8" value={steps} onChange={e => { setSteps(Number(e.target.value)); setRun(0); }} aria-label="Jumlah langkah"/>
          <output>{steps}</output>
        </label>
      ) : <p className="fx-curve-label">cubic-bezier(.34, 1.56, .64, 1)</p>}
      <div className="lab-stage fx-stage">
        <div className="fx-lane">
          <div
            key={`${run}-${side}-${steps}`}
            className={`fx-bezier-dot ${run > 0 ? "fx-bezier-run" : ""}`}
            style={{ animationTimingFunction: side === "a" ? "cubic-bezier(0.34, 1.56, 0.64, 1)" : `steps(${steps}, end)` }}
          >→</div>
        </div>
      </div>
      <LabStatus>
        {side === "a"
          ? "Cubic Bezier: objek bergerak halus, mempercepat lalu melewati target sedikit sebelum kembali (overshoot)."
          : `Steps: objek berpindah dalam ${steps} langkah diskret tanpa interpolasi halus.`}
      </LabStatus>
    </LabShell>
  );
}

export function TransformPerformanceLab({ pair }: { pair: Pair }) {
  const [side, setSide] = useState<"a" | "b">("a");
  const [moved, setMoved] = useState(false);

  function choose(next: "a" | "b") { setSide(next); setMoved(false); }
  function reset() { setSide("a"); setMoved(false); }

  return (
    <LabShell
      chip="Performa animasi"
      instruction="Klik Putar untuk menggeser kotak. Transform dianimasikan lewat compositor; Top/Left mengubah posisi layout sehingga browser menghitung ulang tata letak."
      onReset={reset}
      note="Contoh visual menyederhanakan proses render. Pada halaman nyata, animasi transform/opacity umumnya lebih murah daripada mengubah left/top setiap frame."
    >
      <SideChooser pair={pair} side={side} onChange={choose}>
        <button type="button" className="primary-button" onClick={() => setMoved(value => !value)}>{moved ? "Kembalikan" : "Putar"}</button>
      </SideChooser>
      <div className="lab-stage fx-stage">
        <div className="fx-perf-scene">
          <div
            className={`fx-perf-dot ${side === "a" ? "fx-perf-transform" : "fx-perf-position"}`}
            style={side === "a" ? { transform: `translateX(${moved ? 150 : 0}px)` } : { left: `${moved ? 150 : 0}px` }}
          >{side === "a" ? "T" : "L"}</div>
        </div>
        <div className="fx-perf-meters">
          <div><span>Layout / reflow</span><div className="fx-meter"><i style={{ width: side === "a" ? "14%" : "90%" }} className={side === "a" ? "is-good" : "is-busy"}/></div><b>{side === "a" ? "minim" : "tinggi"}</b></div>
          <div><span>Compositor / GPU</span><div className="fx-meter"><i style={{ width: side === "a" ? "88%" : "30%" }} className={side === "a" ? "is-good" : "is-busy"}/></div><b>{side === "a" ? "aktif" : "rendah"}</b></div>
        </div>
      </div>
      <LabStatus>
        {side === "a"
          ? `Transform: ${moved ? "translateX(150px) menggeser kotak secara visual" : "siap diputar"}; properti transform tidak mengubah aliran layout.`
          : `Top/Left: ${moved ? "left: 150px mengubah layout dan memicu reflow/paint" : "siap diputar"}; properti posisi memengaruhi tata letak.`}
      </LabStatus>
    </LabShell>
  );
}

export function OpacityVisibilityLab({ pair }: { pair: Pair }) {
  const [side, setSide] = useState<"a" | "b">("a");
  const [hidden, setHidden] = useState(false);
  const [clicks, setClicks] = useState(0);

  function choose(next: "a" | "b") { setSide(next); setHidden(false); setClicks(0); }
  function reset() { setSide("a"); setHidden(false); setClicks(0); }

  return (
    <LabShell
      chip="Interaksi elemen"
      instruction="Sembunyikan target lalu coba klik. Opacity 0 membuat elemen transparan tetapi masih bisa diklik; Visibility hidden menyembunyikannya dari tampilan dan interaksi."
      onReset={reset}
      note="Keduanya tetap menyisakan ruang layout. Untuk menghapus ruang sekaligus, properti display: none atau unmount dari DOM diperlukan."
    >
      <SideChooser pair={pair} side={side} onChange={choose}>
        <button type="button" className="primary-button" onClick={() => setHidden(value => !value)}>{hidden ? "Tampilkan" : "Sembunyikan"}</button>
      </SideChooser>
      <div className="lab-stage fx-stage">
        <div className="fx-vis-scene">
          <button
            type="button"
            className={`fx-target ${hidden ? "is-hidden" : ""}`}
            style={side === "a" ? { opacity: hidden ? 0 : 1 } : { visibility: hidden ? "hidden" : "visible" }}
            onClick={() => setClicks(value => value + 1)}
          >Klik target <span>{clicks} klik</span></button>
        </div>
      </div>
      <LabStatus>
        {side === "a"
          ? hidden ? `Opacity: opacity 0 membuat elemen tak terlihat, tetapi masih menempati layout dan dapat diklik (${clicks} klik).` : "Opacity: elemen terlihat. Klik Sembunyikan lalu coba klik area target."
          : hidden ? "Visibility: visibility hidden menyembunyikan elemen dan mematikan klik/fokus, tetapi ruang layoutnya tetap disediakan." : "Visibility: elemen terlihat. Klik Sembunyikan untuk menonaktifkan tampilan dan interaksinya."}
      </LabStatus>
    </LabShell>
  );
}

export function BlurBackdropLab({ pair }: { pair: Pair }) {
  const [side, setSide] = useState<"a" | "b">("a");
  const [strength, setStrength] = useState(6);

  function reset() { setSide("a"); setStrength(6); }

  return (
    <LabShell
      chip="Filter visual"
      instruction="Geser kekuatan blur. Blur memburamkan kartu beserta teksnya; Backdrop Blur hanya memburamkan latar di belakang kartu sehingga teks tetap tajam."
      onReset={reset}
      note="Backdrop-filter membutuhkan latar kartu yang semi-transparan. Dukungan browser modern baik, tetapi selalu sediakan fallback warna."
    >
      <SideChooser pair={pair} side={side} onChange={setSide} />
      <label className="lab-slider">Kekuatan blur
        <input type="range" min="0" max="10" value={strength} onChange={e => setStrength(Number(e.target.value))} aria-label="Kekuatan blur"/>
        <output>{strength}px</output>
      </label>
      <div className="lab-stage fx-stage">
        <div className="fx-blur-scene">
          <span className="fx-blob blob-one"/><span className="fx-blob blob-two"/><span className="fx-blob blob-three"/>
          <div
            className="fx-blur-card"
            style={side === "a" ? { filter: `blur(${strength}px)` } : { backdropFilter: `blur(${strength}px)`, WebkitBackdropFilter: `blur(${strength}px)` }}
          ><strong>Kartu Profil</strong><span>Teks ini {side === "a" ? "ikut buram" : "tetap tajam"}</span></div>
        </div>
      </div>
      <LabStatus>
        {side === "a"
          ? `Blur: filter: blur(${strength}px) memburamkan kartu beserta teks dan isinya.`
          : `Backdrop Blur: backdrop-filter: blur(${strength}px) memburamkan latar di belakang kartu; teks kartu tetap tajam.`}
      </LabStatus>
    </LabShell>
  );
}

export function CrossfadeMorphLab({ pair }: { pair: Pair }) {
  const [side, setSide] = useState<"a" | "b">("a");
  const [toggled, setToggled] = useState(false);

  function choose(next: "a" | "b") { setSide(next); setToggled(false); }
  function reset() { setSide("a"); setToggled(false); }

  return (
    <LabShell
      chip="Transisi bentuk"
      instruction="Klik Ganti bentuk. Crossfade memudarkan dua elemen terpisah (lingkaran keluar, persegi masuk); Morph mengubah bentuk, warna, dan rotasi satu elemen yang sama."
      onReset={reset}
      note="Crossfade membutuhkan dua elemen/keadaan opacity; Morph menganimasikan properti bentuk pada elemen yang sama."
    >
      <SideChooser pair={pair} side={side} onChange={choose}>
        <button type="button" className="primary-button" onClick={() => setToggled(value => !value)}>Ganti bentuk</button>
      </SideChooser>
      <div className="lab-stage fx-stage">
        {side === "a" ? (
          <div className="fx-cross-wrap" aria-label="Crossfade dua elemen">
            <div className="fx-cross-shape fx-circle" style={{ opacity: toggled ? 0 : 1 }}>A</div>
            <div className="fx-cross-shape fx-square" style={{ opacity: toggled ? 1 : 0 }}>B</div>
            <span className="fx-shape-caption">dua elemen · opacity bertukar</span>
          </div>
        ) : (
          <div className="fx-cross-wrap" aria-label="Morph satu elemen">
            <div
              className="fx-morph-shape"
              style={{
                borderRadius: toggled ? "16%" : "50%",
                background: toggled ? "var(--pink)" : "var(--accent)",
                transform: toggled ? "rotate(45deg) scale(1.08)" : "rotate(0deg) scale(1)",
              }}
            >{toggled ? "B" : "A"}</div>
            <span className="fx-shape-caption">satu elemen · border-radius & warna berubah</span>
          </div>
        )}
      </div>
      <LabStatus>
        {side === "a"
          ? "Crossfade: lingkaran A memudar keluar sementara persegi B memudar masuk; keduanya elemen terpisah yang saling menumpuk."
          : "Morph: satu elemen berubah dari lingkaran ungu menjadi kotak pink berotasi secara kontinu."}
      </LabStatus>
    </LabShell>
  );
}

export function RipplePulseLab({ pair }: { pair: Pair }) {
  const [side, setSide] = useState<"a" | "b">("a");
  const [ripples, setRipples] = useState(0);
  const [pulsing, setPulsing] = useState(false);

  function choose(next: "a" | "b") { setSide(next); setRipples(0); setPulsing(false); }
  function reset() { setSide("a"); setRipples(0); setPulsing(false); }
  function triggerRipple() { setRipples(value => value + 1); }
  function togglePulse() { setPulsing(value => !value); }

  return (
    <LabShell
      chip="Umpan balik & status"
      instruction="Ripple adalah gelombang sekali klik yang menyebar lalu hilang. Pulse adalah denyut berulang yang terus berjalan selama status aktif."
      onReset={reset}
      note="Ripple dipicu interaksi pengguna; Pulse biasanya menandai status yang sedang berlangsung. Keduanya sebaiknya dinonaktifkan dengan prefers-reduced-motion."
    >
      <SideChooser pair={pair} side={side} onChange={choose}>
        {side === "a" ? (
          <button type="button" className="primary-button" onClick={triggerRipple}>Picu ripple</button>
        ) : (
          <button type="button" className="primary-button" onClick={togglePulse}>{pulsing ? "Hentikan pulse" : "Aktifkan pulse"}</button>
        )}
      </SideChooser>
      <div className="lab-stage fx-stage">
        {side === "a" ? (
          <button type="button" className="fx-ripple-button" onClick={triggerRipple}>
            Simpan
            {ripples > 0 && <span key={ripples} className="fx-ripple-wave"/>}
          </button>
        ) : (
          <div className="fx-pulse-wrap">
            <span className={`fx-pulse-dot ${pulsing ? "is-pulsing" : ""}`}><i/></span>
            <strong>{pulsing ? "Merekam…" : "Siap merekam"}</strong>
          </div>
        )}
      </div>
      <LabStatus>
        {side === "a"
          ? ripples > 0 ? `Ripple: gelombang muncul dari tombol lalu memudar; sudah dipicu ${ripples} kali.` : "Ripple menunggu klik. Klik Picu ripple atau tombol Simpan untuk memicu gelombang."
          : pulsing ? "Pulse: denyut berulang terus selama status merekam aktif." : "Pulse belum aktif. Klik Aktifkan pulse untuk melihat denyut berulang."}
      </LabStatus>
    </LabShell>
  );
}

export function StaggerSimultaneousLab({ pair }: { pair: Pair }) {
  const [side, setSide] = useState<"a" | "b">("a");
  const [run, setRun] = useState(0);
  const items = [1, 2, 3, 4, 5];

  function choose(next: "a" | "b") { setSide(next); setRun(0); }
  function reset() { setSide("a"); setRun(0); }

  return (
    <LabShell
      chip="Urutan animasi"
      instruction="Klik Jalankan animasi. Stagger memberi delay bertingkat 120 ms per kartu; Simultaneous memulai semua kartu pada saat yang sama."
      onReset={reset}
      note="Stagger membuat daftar terasa hidup, tetapi delay total untuk banyak item bisa membuat pengguna menunggu terlalu lama."
    >
      <SideChooser pair={pair} side={side} onChange={choose}>
        <button type="button" className="primary-button" onClick={() => setRun(value => value + 1)}>Jalankan animasi</button>
      </SideChooser>
      <div className="lab-stage fx-stage">
        <div className="fx-stagger-list" key={`${run}-${side}`}>
          {items.map((item, index) => (
            <div
              key={item}
              className={`fx-stagger-item ${run > 0 ? "is-running" : ""}`}
              style={{ animationDelay: `${side === "a" ? index * 120 : 0}ms` }}
            >{item}</div>
          ))}
        </div>
      </div>
      <LabStatus>
        {side === "a"
          ? `Stagger: 5 kartu muncul bergiliran dengan delay 0, 120, 240, 360, dan 480 ms.`
          : "Simultaneous: kelima kartu mulai beranimasi bersama pada delay 0 ms."}
      </LabStatus>
    </LabShell>
  );
}

export function ProgressLab({ pair }: { pair: Pair }) {
  const [side, setSide] = useState<"a" | "b">("a");
  const [progress, setProgress] = useState(40);
  const [loading, setLoading] = useState(false);

  function choose(next: "a" | "b") { setSide(next); setLoading(false); }
  function reset() { setSide("a"); setProgress(40); setLoading(false); }

  return (
    <LabShell
      chip="Indikator progres"
      instruction="Determinate menampilkan persentase kemajuan yang sudah diketahui lewat slider. Indeterminate hanya menandai proses berjalan tanpa persentase karena sisa waktu tidak diketahui."
      onReset={reset}
      note="Untuk Determinate, gunakan role=progressbar dengan aria-valuenow. Untuk Indeterminate, jangan isi aria-valuenow."
    >
      <SideChooser pair={pair} side={side} onChange={choose}>
        {side === "b" && <button type="button" className="primary-button" onClick={() => setLoading(value => !value)}>{loading ? "Hentikan" : "Mulai memuat"}</button>}
      </SideChooser>
      {side === "a" && (
        <label className="lab-slider">Progres
          <input type="range" min="0" max="100" step="5" value={progress} onChange={e => setProgress(Number(e.target.value))} aria-label="Progres"/>
          <output>{progress}%</output>
        </label>
      )}
      <div className="lab-stage fx-stage">
        {side === "a" ? (
          <div className="fx-progress-wrap">
            <div className="fx-progress-track" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
              <div className="fx-progress-fill" style={{ width: `${progress}%` }}/>
            </div>
            <strong className="fx-progress-value">{progress}%</strong>
          </div>
        ) : (
          <div className="fx-progress-wrap">
            <div className="fx-progress-track" role="progressbar" aria-label="Memuat">
              <div className={`fx-indeterminate-bar ${loading ? "is-loading" : ""}`}/>
            </div>
            <strong className="fx-progress-value">{loading ? "Memuat…" : "Menunggu"}</strong>
          </div>
        )}
      </div>
      <LabStatus>
        {side === "a"
          ? `Determinate: ${progress}% kemajuan diketahui dan ditampilkan sebagai lebar bar serta aria-valuenow.`
          : loading ? "Indeterminate: proses berjalan tanpa angka persentase; durasi sisa tidak diketahui." : "Indeterminate siap. Klik Mulai memuat untuk melihat animasi tanpa persentase."}
      </LabStatus>
    </LabShell>
  );
}

export function FillModeLab({ pair }: { pair: Pair }) {
  const [side, setSide] = useState<"a" | "b">("a");
  const [run, setRun] = useState(0);

  function choose(next: "a" | "b") { setSide(next); setRun(0); }
  function reset() { setSide("a"); setRun(0); }

  return (
    <LabShell
      chip="animation-fill-mode"
      instruction="Klik Putar (delay 600 ms, durasi 600 ms). Forwards menahan kotak di posisi akhir setelah animasi selesai; Backwards memakai keyframe awal selama delay lalu kembali ke gaya dasar setelah selesai."
      onReset={reset}
      note="animation-fill-mode: both menggabungkan keduanya: keyframe awal selama delay dan keyframe akhir setelah selesai."
    >
      <SideChooser pair={pair} side={side} onChange={choose}>
        <button type="button" className="primary-button" onClick={() => setRun(value => value + 1)}>Putar (delay 600ms)</button>
      </SideChooser>
      <div className="lab-stage fx-stage">
        <div className="fx-fill-scene">
          <span className="fx-fill-mark">awal</span>
          <span className="fx-fill-mark fx-fill-end">akhir</span>
          <div
            key={`${run}-${side}`}
            className={`fx-fill-box fx-fill-anim ${side === "a" ? "fx-fill-forwards" : "fx-fill-backwards"} ${run > 0 ? "is-running" : ""}`}
          >Kotak</div>
        </div>
      </div>
      <LabStatus>
        {side === "a"
          ? "Fill Forwards: setelah animasi selesai, kotak tetap di posisi akhir (translateX 140px)."
          : "Fill Backwards: selama delay kotak memakai keyframe awal (opacity 0), lalu setelah animasi selesai kembali ke gaya dasar (kiri)."}
      </LabStatus>
    </LabShell>
  );
}

export function LoadRevealLab({ pair }: { pair: Pair }) {
  const [side, setSide] = useState<"a" | "b">("a");
  const [loadRun, setLoadRun] = useState(0);
  const [scroll, setScroll] = useState(0);

  function choose(next: "a" | "b") { setSide(next); setLoadRun(0); setScroll(0); }
  function reset() { setSide("a"); setLoadRun(0); setScroll(0); }

  return (
    <LabShell
      chip="Pemicu animasi"
      instruction="Load Animation berjalan begitu elemen dimuat. Scroll Reveal menunggu elemen masuk ke viewport saat pengguna menggulir."
      onReset={reset}
      note="Scroll reveal biasanya memakai IntersectionObserver. Konten penting tetap harus terlihat tanpa animasi/reduced-motion."
    >
      <SideChooser pair={pair} side={side} onChange={choose}>
        {side === "a" ? (
          <button type="button" className="primary-button" onClick={() => setLoadRun(value => value + 1)}>Putar load animation</button>
        ) : (
          <button type="button" className="primary-button" onClick={() => setScroll(150)}>Gulir ke item</button>
        )}
      </SideChooser>
      {side === "b" && (
        <label className="lab-slider">Posisi scroll
          <input type="range" min="0" max="160" step="10" value={scroll} onChange={e => setScroll(Number(e.target.value))} aria-label="Posisi scroll"/>
          <output>{scroll}px</output>
        </label>
      )}
      <div className="lab-stage fx-stage">
        <div className="fx-reveal-viewport">
          {side === "a" ? (
            <div key={loadRun} className={`fx-reveal-card ${loadRun > 0 ? "is-loading-anim" : ""}`}>Kartu hero</div>
          ) : (
            <div className="fx-reveal-track" style={{ transform: `translateY(-${scroll}px)` }}>
              <div className="fx-reveal-spacer">Area atas — gulir ke bawah</div>
              <div className={`fx-reveal-card ${scroll > 80 ? "is-revealed" : ""}`}>Kartu konten</div>
            </div>
          )}
        </div>
      </div>
      <LabStatus>
        {side === "a"
          ? loadRun > 0 ? "Load Animation: kartu hero beranimasi saat komponen dimuat tanpa menunggu pengguna menggulir." : "Load Animation siap. Klik Putar load animation."
          : scroll > 80 ? `Scroll Reveal: pada scroll ${scroll}px kartu masuk viewport dan beranimasi muncul.` : `Scroll Reveal: kartu masih di bawah viewport (scroll ${scroll}px); gulir untuk memicunya.`}
      </LabStatus>
    </LabShell>
  );
}

export function ParallaxLab({ pair }: { pair: Pair }) {
  const [side, setSide] = useState<"a" | "b">("a");
  const [scroll, setScroll] = useState(0);

  function reset() { setSide("a"); setScroll(0); }
  const bgFactor = side === "a" ? 0.3 : 1;
  const midFactor = side === "a" ? 0.6 : 1;
  const frontFactor = 1;

  return (
    <LabShell
      chip="Kedalaman scroll"
      instruction="Geser posisi scroll. Parallax menggerakkan layer latar lebih lambat daripada layer depan sehingga muncul kedalaman; Static menggerakkan semua layer dengan jarak sama."
      onReset={reset}
      note="Contoh memakai faktor 0,3 / 0,6 / 1 untuk parallax dan 1 / 1 / 1 untuk static."
    >
      <SideChooser pair={pair} side={side} onChange={setSide} />
      <label className="lab-slider">Posisi scroll
        <input type="range" min="0" max="120" step="10" value={scroll} onChange={e => setScroll(Number(e.target.value))} aria-label="Posisi scroll"/>
        <output>{scroll}px</output>
      </label>
      <div className="lab-stage fx-stage">
        <div className="fx-parallax-scene">
          <div className="fx-parallax-layer fx-layer-bg" style={{ transform: `translateY(${-scroll * bgFactor}px)` }}><span className="fx-sun"/></div>
          <div className="fx-parallax-layer fx-layer-mid" style={{ transform: `translateY(${-scroll * midFactor}px)` }}/>
          <div className="fx-parallax-layer fx-layer-front" style={{ transform: `translateY(${-scroll * frontFactor}px)` }}><span>FRONT</span></div>
        </div>
      </div>
      <LabStatus>
        {side === "a"
          ? `Parallax: scroll ${scroll}px → latar bergeser ${Math.round(scroll * bgFactor)}px, tengah ${Math.round(scroll * midFactor)}px, depan ${Math.round(scroll * frontFactor)}px.`
          : `Static: scroll ${scroll}px → semua layer bergeser ${scroll}px; tidak ada perbedaan kedalaman.`}
      </LabStatus>
    </LabShell>
  );
}

export function ShakeBounceFeedbackLab({ pair }: { pair: Pair }) {
  const [side, setSide] = useState<"a" | "b">("a");
  const [run, setRun] = useState(0);

  function choose(next: "a" | "b") { setSide(next); setRun(0); }
  function reset() { setSide("a"); setRun(0); }

  return (
    <LabShell
      chip="Umpan balik gerak"
      instruction="Klik Picu efek. Shake bergetar kiri-kanan singkat untuk menandai error; Bounce memantul naik-turun untuk memberi penekanan atau perhatian."
      onReset={reset}
      note="Jangan mengandalkan gerakan saja untuk menyampaikan error. Sertakan pesan teks dan hormati prefers-reduced-motion."
    >
      <SideChooser pair={pair} side={side} onChange={choose}>
        <button type="button" className="primary-button" onClick={() => setRun(value => value + 1)}>Picu efek</button>
      </SideChooser>
      <div className="lab-stage fx-stage">
        <div key={`${run}-${side}`} className={`fx-feedback-object ${run > 0 ? (side === "a" ? "fx-shake-run" : "fx-bounce-run-fx") : ""}`}>{side === "a" ? "✕" : "★"}</div>
      </div>
      <LabStatus>
        {side === "a"
          ? "Shake: getaran horizontal singkat menandai input salah atau aksi ditolak."
          : "Bounce: pantulan vertikal menarik perhatian dan memberi penekanan positif."}
      </LabStatus>
    </LabShell>
  );
}
