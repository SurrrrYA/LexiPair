"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import type { Pair } from "@/lib/data";
import { LabShell, LabStatus, SideChooser } from "./lab-ui";

export function BounceSpringLab({ pair }: { pair: Pair }) {
  const [side, setSide] = useState<"a" | "b">("a");
  const [started, setStarted] = useState(false);
  const [run, setRun] = useState(0);

  function choose(next: "a" | "b") {
    setSide(next);
    setStarted(false);
  }
  function play() {
    setStarted(true);
    setRun(value => value + 1);
  }
  function reset() {
    setSide("a");
    setStarted(false);
    setRun(0);
  }

  return (
    <LabShell
      chip="Animasi real"
      instruction="Pilih Bounce atau Spring, lalu klik Putar. Bounce memantul di lantai; Spring bergerak melewati target lalu kembali ke keseimbangan."
      onReset={reset}
      note="Keduanya simulasi gerak visual. Rumus fisika sebenarnya membutuhkan simulasi per frame di engine."
    >
      <SideChooser pair={pair} side={side} onChange={choose}>
        <button type="button" className="primary-button" onClick={play}><Play size={14}/> Putar</button>
      </SideChooser>
      <div className="lab-stage motion-lab-stage" key={run}>
        {side === "a" ? (
          <div className="bounce-lane" aria-label="Animasi bola memantul">
            <div className={`bounce-ball ${started ? "bounce-run" : ""}`}><span>✳</span></div>
            <div className="bounce-floor"/>
          </div>
        ) : (
          <div className="spring-lane" aria-label="Animasi bola pegas melewati target">
            <div className="spring-target"/>
            <div className={`spring-ball ${started ? "spring-run" : ""}`}><span>✳</span></div>
            <span className="spring-goal-label">target</span>
          </div>
        )}
      </div>
      <LabStatus>
        {side === "a"
          ? started ? "Bounce: bola memantul beberapa kali dengan pantulan yang makin rendah." : "Bounce memakai keyframe pantulan: bola naik-turun lalu berhenti."
          : started ? "Spring: bola melewati target, berayun balik, lalu mereda menuju keseimbangan." : "Spring bergerak mengikuti gaya pegas dan redaman, bukan sekadar naik-turun."}
      </LabStatus>
    </LabShell>
  );
}

export function TweenKeyframeLab({ pair }: { pair: Pair }) {
  const [side, setSide] = useState<"a" | "b">("a");
  const [progress, setProgress] = useState(0);
  const x = side === "a"
    ? progress * 2
    : progress <= 50
      ? (progress / 50) * 140
      : 140 + ((progress - 50) / 50) * 60;

  function reset() {
    setSide("a");
    setProgress(0);
  }

  return (
    <LabShell
      chip="Interpolasi interaktif"
      instruction="Geser kemajuan animasi dari 0% ke 100%. Tween menghitung satu garis lurus dari 0 ke 200 px; Keyframe mengikuti tiga titik: 0 px, 140 px di tengah, lalu 200 px."
      onReset={reset}
      note="Pada 25%, Tween sudah di 50 px sedangkan Keyframe di 70 px. Itu karena Keyframe mengikuti segmen 0% → 50% menuju 140 px."
    >
      <SideChooser pair={pair} side={side} onChange={setSide} />
      <div className="lab-stage tween-stage" data-side={side}>
        <div className="tween-track">
          <span className="tween-end tween-start">0</span>
          {side === "b" && <span className="tween-key" style={{ left: "70%" }}>50% · 140</span>}
          <span className="tween-end tween-end-label">200 px</span>
          <div className="tween-dot" style={{ left: `${(x / 200) * 100}%` }}>{Math.round(x)}</div>
        </div>
        <div className="tween-readout"><b>Kemajuan {progress}%</b><span>Posisi x = {Math.round(x)} px</span></div>
      </div>
      <label className="lab-slider">Kemajuan animasi
        <input type="range" min="0" max="100" value={progress} onChange={e => setProgress(Number(e.target.value))} aria-label="Kemajuan animasi"/>
        <output>{progress}%</output>
      </label>
      <LabStatus>
        {side === "a"
          ? `Tween: interpolasi linear x = 200 × ${progress}% = ${Math.round(x)} px.`
          : `Keyframe: pada ${progress}% posisi x = ${Math.round(x)} px, mengikuti titik 0 / 50% (140 px) / 100% (200 px).`}
      </LabStatus>
    </LabShell>
  );
}

export function RotateLab({ pair }: { pair: Pair }) {
  const [side, setSide] = useState<"a" | "b">("a");
  const [angle, setAngle] = useState(0);

  function rotate() {
    setAngle(value => value + (side === "a" ? 90 : -90));
  }
  function choose(next: "a" | "b") {
    setSide(next);
    setAngle(0);
  }
  function reset() {
    setSide("a");
    setAngle(0);
  }

  return (
    <LabShell
      chip="Transform real"
      instruction="Klik Putar 90° berulang kali. Sisi Clockwise memakai sudut positif (+90°); Counterclockwise memakai sudut negatif (−90°)."
      onReset={reset}
      note="Arah ini mengikuti koordinat CSS standar, dengan sumbu Y mengarah ke bawah."
    >
      <SideChooser pair={pair} side={side} onChange={choose}>
        <button type="button" className="primary-button" onClick={rotate}><Play size={14}/> Putar 90°</button>
      </SideChooser>
      <div className="lab-stage rotate-stage">
        <div className="rotate-compass" aria-hidden="true"><span>atas</span></div>
        <div className="rotate-object" style={{ transform: `rotate(${angle}deg)` }} aria-label={`Sudut rotasi ${angle} derajat`}>↑</div>
        <p className="rotate-value">{angle > 0 ? `+${angle}` : angle}°</p>
      </div>
      <LabStatus>
        {side === "a"
          ? `Clockwise: sudut ${angle > 0 ? "+" : ""}${angle}°. Nilai positif memutar searah jarum jam.`
          : `Counterclockwise: sudut ${angle}°. Nilai negatif memutar berlawanan arah jarum jam.`}
      </LabStatus>
    </LabShell>
  );
}
