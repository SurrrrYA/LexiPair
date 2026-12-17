"use client";

import { useState } from "react";
import { ArrowRight, Check, Play, RotateCcw } from "lucide-react";
import type { Pair } from "@/lib/data";
import type { Lesson } from "@/lib/lessons";

export function ExampleWalkthrough({ pair, lesson }: { pair: Pair; lesson: Lesson }) {
  const [step, setStep] = useState(0);
  const labels = ["Kondisi awal", "Proses", "Hasil"];

  return <section className="example-section" id="contoh" aria-labelledby="example-title">
    <div className="section-heading">
      <div><span className="eyebrow">SATU KASUS, DUA PENDEKATAN</span><h2 id="example-title">Lihat bedanya lewat contoh</h2></div>
      <span className="section-chip">Diagram bertahap</span>
    </div>
    <div className="scenario-intro"><h3>{lesson.scenario}</h3><p>Ikuti alur yang sama di kedua sisi. Diagram ini menjelaskan contoh; kode tidak dieksekusi di sini.</p></div>
    <ol className="step-navigation" aria-label="Tahapan contoh">
      {labels.map((label, index) => <li key={label}>
        <button onClick={() => setStep(index)} aria-current={step === index ? "step" : undefined} className={step >= index ? "reached" : ""}>
          <span>{step > index ? <Check size={14}/> : index + 1}</span>{label}
        </button>
      </li>)}
    </ol>
    <div className="shared-input"><span>INPUT / KONDISI AWAL</span><p>{lesson.input}</p></div>
    <div className="example-branches" aria-live="polite" aria-atomic="true">
      {([pair.a, pair.b]).map((term, index) => <article className={`example-branch branch-${index}`} key={term}>
        <div className="branch-connector" aria-hidden="true">↓</div>
        <span className="branch-label">{index === 0 ? "A" : "B"} / {term}</span>
        <h3>{labels[step]}</h3>
        {step === 0 ? <p>Kondisi di atas akan dilihat dari sisi <strong>{term}</strong>. Lanjutkan untuk memahami prosesnya.</p> :
          step === 1 ? <><pre><code>{index === 0 ? pair.codeA : pair.codeB}</code></pre><p>{lesson.explanation[index]}</p></> :
          <div className="example-result"><Check size={20}/><p>{lesson.result[index]}</p></div>}
      </article>)}
    </div>
    <div className="example-controls"><span>Langkah {step + 1} dari 3 · {labels[step]}</span><div>
      <button className="secondary-button" onClick={() => setStep(0)} aria-label="Reset contoh"><RotateCcw size={15}/> Reset</button>
      <button className="primary-button" onClick={() => setStep(step === 2 ? 0 : step + 1)}>{step === 2 ? <><RotateCcw size={15}/> Ulangi contoh</> : step === 0 ? <><Play size={15}/> Coba contoh</> : <>Lihat hasil <ArrowRight size={15}/></>}</button>
    </div></div>
  </section>;
}
