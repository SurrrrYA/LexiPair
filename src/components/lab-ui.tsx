"use client";

import type { ReactNode } from "react";
import { RotateCcw } from "lucide-react";
import type { Pair } from "@/lib/data";

export function LabShell({
  chip,
  instruction,
  onReset,
  note,
  children,
}: {
  chip: string;
  instruction: string;
  onReset: () => void;
  note?: string;
  children: ReactNode;
}) {
  return (
    <section className="playground concept-lab" id="playground">
      <div className="section-heading">
        <h2><span className="live-dot"/> Playground interaktif</h2>
        <span className="section-chip">{chip}</span>
      </div>
      <div className="lab-body">
        <p className="demo-instructions">{instruction}</p>
        {children}
        <div className="lab-footer-row">
          <button className="secondary-button" onClick={onReset} aria-label="Reset demo"><RotateCcw size={15}/> Reset</button>
          {note && <p className="lab-note">{note}</p>}
        </div>
      </div>
    </section>
  );
}

export function SideChooser({
  pair,
  side,
  onChange,
  children,
}: {
  pair: Pair;
  side: "a" | "b";
  onChange: (side: "a" | "b") => void;
  children?: ReactNode;
}) {
  return (
    <div className="playground-toolbar">
      <div className="segmented" role="group" aria-label="Pilih sisi contoh">
        <button type="button" onClick={() => onChange("a")} aria-pressed={side === "a"} className={side === "a" ? "selected" : ""}>{pair.a}</button>
        <button type="button" onClick={() => onChange("b")} aria-pressed={side === "b"} className={side === "b" ? "selected" : ""}>{pair.b}</button>
      </div>
      {children}
    </div>
  );
}

export function LabStatus({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "good" | "warn" | "bad" }) {
  return <p className={`lab-status lab-status-${tone}`} role="status" aria-live="polite">{children}</p>;
}
