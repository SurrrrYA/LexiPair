"use client";

import { useEffect, useState } from "react";
import type { Pair } from "@/lib/data";
import { markQuiz, readLearning, saveNote } from "@/lib/learning";
import { LabShell, LabStatus } from "./lab-ui";

function initialTarget(pair: Pair): "a" | "b" {
  return pair.slug.length % 2 === 0 ? "a" : "b";
}

function useQuiz(pair: Pair) {
  const [target, setTarget] = useState<"a" | "b">(() => initialTarget(pair));
  const [picked, setPicked] = useState<"a" | "b" | null>(null);
  const correct = picked !== null && picked === target;
  function choose(side: "a" | "b") {
    if (picked !== null) return;
    setPicked(side);
    markQuiz(pair.slug, side === target);
  }
  function next() {
    setTarget(side => side === "a" ? "b" : "a");
    setPicked(null);
  }
  function reset() {
    setTarget(initialTarget(pair));
    setPicked(null);
  }
  return { target, picked, correct, choose, next, reset };
}

export function QuizBox({ pair }: { pair: Pair }) {
  const quiz = useQuiz(pair);
  const statement = quiz.target === "a" ? pair.defA : pair.defB;
  return (
    <div className="quiz-box">
      <p className="quiz-prompt">Istilah mana yang cocok dengan pernyataan ini?</p>
      <blockquote className="quiz-statement">{statement}</blockquote>
      <div className="quiz-options">
        {(["a", "b"] as const).map(side => (
          <button
            key={side}
            type="button"
            aria-label={`Pilih ${side === "a" ? pair.a : pair.b}`}
            className={`quiz-option ${quiz.picked === side ? (quiz.correct ? "is-correct" : "is-wrong") : ""}`}
            onClick={() => quiz.choose(side)}
          >{side === "a" ? pair.a : pair.b}</button>
        ))}
      </div>
      {quiz.picked ? (
        <p className={`quiz-feedback ${quiz.correct ? "is-good" : "is-bad"}`} role="status">
          {quiz.correct ? "Benar! " : `Belum tepat. Jawaban yang cocok: ${quiz.target === "a" ? pair.a : pair.b}. `}
          {quiz.target === "a" ? pair.useA : pair.useB}
        </p>
      ) : (
        <p className="quiz-feedback">Pilih salah satu istilah. Progres belajar tersimpan di browser ini.</p>
      )}
      <button type="button" className="secondary-button compact" onClick={quiz.next}>Soal berikutnya</button>
    </div>
  );
}

export function ConceptQuizLab({ pair }: { pair: Pair }) {
  const quiz = useQuiz(pair);
  const statement = quiz.target === "a" ? pair.defA : pair.defB;
  return (
    <LabShell
      chip="Kuis konsep"
      instruction="Baca pernyataan lalu pilih istilah yang paling cocok. Klik Soal berikutnya untuk menguji definisi sisi lainnya."
      onReset={quiz.reset}
      note="Jawaban benar menandai istilah selesai di progres belajar lokal; jawaban salah masuk daftar review."
    >
      <div className="lab-stage concept-quiz-stage">
        <p className="quiz-prompt">Istilah mana yang cocok dengan pernyataan ini?</p>
        <blockquote className="quiz-statement">{statement}</blockquote>
        <div className="quiz-options">
          {(["a", "b"] as const).map(side => (
            <button
              key={side}
              type="button"
              data-demo-action
              aria-label={`Pilih ${side === "a" ? pair.a : pair.b}`}
              className={`quiz-option ${quiz.picked === side ? (quiz.correct ? "is-correct" : "is-wrong") : ""}`}
              onClick={() => quiz.choose(side)}
            >{side === "a" ? pair.a : pair.b}</button>
          ))}
        </div>
        <button type="button" className="secondary-button compact" onClick={quiz.next}>Soal berikutnya</button>
      </div>
      <LabStatus tone={quiz.picked ? (quiz.correct ? "good" : "bad") : "neutral"}>
        {quiz.picked
          ? quiz.correct
            ? `Benar! ${quiz.target === "a" ? pair.a : pair.b}: ${quiz.target === "a" ? pair.useA : pair.useB}`
            : `Belum tepat. Jawaban: ${quiz.target === "a" ? pair.a : pair.b}. ${quiz.target === "a" ? pair.useA : pair.useB}`
          : `Pertanyaan: definisi ${quiz.target === "a" ? pair.a : pair.b} atau ${quiz.target === "a" ? pair.b : pair.a}? Pilih salah satu.`}
      </LabStatus>
    </LabShell>
  );
}

export function StudyPanel({ pair }: { pair: Pair }) {
  const [note, setNote] = useState("");
  const [saved, setSaved] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    const state = readLearning();
    setNote(state.notes[pair.slug] || "");
    setDone(state.done.includes(pair.slug));
    const sync = () => { const next = readLearning(); setDone(next.done.includes(pair.slug)); };
    window.addEventListener("lexipair-learning", sync);
    return () => window.removeEventListener("lexipair-learning", sync);
  }, [pair.slug]);

  function save() {
    saveNote(pair.slug, note);
    setSaved(note.trim() ? "Catatan tersimpan di browser ini." : "Catatan dikosongkan.");
  }

  return (
    <section className="study-panel" aria-labelledby="study-title">
      <div className="study-head">
        <div>
          <span className="eyebrow">MODUL BELAJAR</span>
          <h2 id="study-title">Cek pemahamanmu</h2>
        </div>
        <span className={`study-status ${done ? "is-done" : ""}`}>{done ? "✓ Sudah selesai" : "Belum selesai"}</span>
      </div>
      <div className="study-grid">
        <QuizBox pair={pair}/>
        <div className="notes-box">
          <label htmlFor="personal-note">Catatan pribadi</label>
          <textarea id="personal-note" rows={5} maxLength={1000} value={note} placeholder="Tulis rangkuman atau contohmu sendiri di sini..." onChange={e => { setNote(e.target.value); setSaved(""); }}/>
          <div className="notes-actions"><button type="button" className="primary-button compact" onClick={save}>Simpan catatan</button><span role="status">{saved}</span></div>
          <p className="quiz-feedback">Progres dan catatan hanya tersimpan di browser ini, tanpa login.</p>
        </div>
      </div>
    </section>
  );
}
