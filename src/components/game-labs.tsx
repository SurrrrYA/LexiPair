"use client";

import { useEffect, useState } from "react";
import type { Pair } from "@/lib/data";
import { LabShell, LabStatus, SideChooser } from "./lab-ui";

const ARENA_W = 360;

function percentX(x: number, width = ARENA_W) {
  return `${(x / width) * 100}%`;
}

export function SpawnDespawnLab({ pair }: { pair: Pair }) {
  const spots = [
    { left: "18%", top: "22%" }, { left: "56%", top: "48%" }, { left: "72%", top: "17%" },
    { left: "35%", top: "62%" }, { left: "80%", top: "57%" }, { left: "8%", top: "54%" },
  ];
  const [side, setSide] = useState<"a" | "b">("a");
  const [entities, setEntities] = useState<number[]>([1]);
  const [nextId, setNextId] = useState(2);
  const [message, setMessage] = useState("Musuh #1 sudah berada di dunia.");

  function choose(next: "a" | "b") {
    setSide(next);
    setMessage(next === "a" ? "Siap memunculkan musuh baru." : "Pilih musuh yang akan dikeluarkan dari dunia.");
  }
  function act() {
    if (side === "a") {
      if (entities.length >= 6) return;
      setEntities(list => [...list, nextId]);
      setMessage(`Spawn: musuh #${nextId} muncul di dunia permainan.`);
      setNextId(value => value + 1);
    } else {
      if (!entities.length) return;
      const id = entities[entities.length - 1];
      setEntities(list => list.slice(0, -1));
      setMessage(`Despawn: musuh #${id} dikeluarkan dari dunia permainan.`);
    }
  }
  function reset() {
    setSide("a");
    setEntities([1]);
    setNextId(2);
    setMessage("Musuh #1 sudah berada di dunia.");
  }

  return (
    <LabShell
      chip="Arena entity"
      instruction="Spawn memasukkan musuh baru ke dunia permainan; Despawn mengeluarkan musuh terakhir dari dunia aktif."
      onReset={reset}
      note="Simulasi entitas; pada engine nyata, spawn/despawn juga mengatur memori, pooling, dan event lifecycle."
    >
      <SideChooser pair={pair} side={side} onChange={choose}>
        <button type="button" className="primary-button" onClick={act} disabled={side === "a" ? entities.length >= 6 : !entities.length}>{side === "a" ? "Spawn musuh" : "Despawn musuh"}</button>
      </SideChooser>
      <div className="lab-stage game-arena spawn-arena" aria-label="Dunia permainan">
        <span className="arena-label">DUNIA PERMAINAN · {entities.length} entitas aktif</span>
        {entities.map(id => {
          const spot = spots[(id - 1) % spots.length];
          return <div key={id} className="game-entity" style={{ left: spot.left, top: spot.top }}><span>👾</span><small>#{id}</small></div>;
        })}
        {!entities.length && <p className="arena-empty">Dunia sepi. Spawn musuh untuk mengisi arena.</p>}
      </div>
      <LabStatus tone={side === "a" ? "good" : "warn"}>{message}</LabStatus>
    </LabShell>
  );
}

export function HitboxHurtboxLab({ pair }: { pair: Pair }) {
  const boxWidth = 60;
  const [side, setSide] = useState<"a" | "b">("a");
  const [hitX, setHitX] = useState(70);
  const [hurtX, setHurtX] = useState(170);
  const overlap = hitX < hurtX + boxWidth && hurtX < hitX + boxWidth;

  function reset() {
    setSide("a");
    setHitX(70);
    setHurtX(170);
  }

  return (
    <LabShell
      chip="Deteksi area"
      instruction="Geser posisi hitbox (area serangan) dan hurtbox (area penerima damage). Keduanya dianggap bertabrakan saat kotak beririsan."
      onReset={reset}
      note="Arena memakai lebar logis 360 px dan kotak 60 px. Sprite tidak otomatis menjadi area tabrakan; hitbox/hurtbox diatur terpisah."
    >
      <SideChooser pair={pair} side={side} onChange={setSide} />
      <div className="lab-controls-row">
        <label className={`lab-slider ${side === "a" ? "is-active" : ""}`}>Posisi hitbox
          <input type="range" min="20" max="240" value={hitX} onChange={e => setHitX(Number(e.target.value))} aria-label="Posisi hitbox"/>
          <output>{hitX}px</output>
        </label>
        <label className={`lab-slider ${side === "b" ? "is-active" : ""}`}>Posisi hurtbox
          <input type="range" min="120" max="280" value={hurtX} onChange={e => setHurtX(Number(e.target.value))} aria-label="Posisi hurtbox"/>
          <output>{hurtX}px</output>
        </label>
      </div>
      <div className="lab-stage game-arena hitbox-arena">
        <span className={`hit-flag ${overlap ? "is-hit" : ""}`}>{overlap ? "KENA! ✓" : "belum bersentuhan"}</span>
        <div className="actor-hitbox" style={{ left: percentX(hitX), width: percentX(boxWidth), top: 118 }}>HITBOX</div>
        <div className={`box-hurtbox ${side === "b" ? "is-active" : ""}`} style={{ left: percentX(hurtX), width: percentX(boxWidth), top: 72 }}>HURTBOX</div>
        <div className="actor-sword" style={{ left: percentX(hitX), width: percentX(boxWidth), top: 118 }}/>
        <div className="actor-enemy" style={{ left: percentX(hurtX), width: percentX(boxWidth), top: 72 }}/>
      </div>
      <LabStatus tone={overlap ? "good" : "neutral"}>
        {side === "a"
          ? overlap ? "Hitbox (area serangan) beririsan dengan hurtbox target → sistem dapat menerapkan damage." : "Hitbox belum mengenai hurtbox. Geser posisi hitbox sampai kotak beririsan."
          : overlap ? "Hurtbox (area penerima) terkena hitbox → target berada dalam jangkauan damage." : "Hurtbox belum terkena hitbox. Geser posisi hurtbox atau hitbox sampai beririsan."}
      </LabStatus>
    </LabShell>
  );
}

export function StaticDynamicLab({ pair }: { pair: Pair }) {
  const [side, setSide] = useState<"a" | "b">("a");
  const [crateX, setCrateX] = useState(0);
  const [message, setMessage] = useState("Belum ada gaya diterapkan.");

  function choose(next: "a" | "b") {
    setSide(next);
    setMessage("Pilih objek lalu terapkan gaya dorong.");
  }
  function push() {
    if (side === "a") {
      setMessage("Static: gaya diterapkan, tetapi dinding tidak bergerak (perpindahan 0 px).");
    } else {
      const next = Math.min(90, crateX + 30);
      setCrateX(next);
      setMessage(`Dynamic: peti bergerak 30 px ke kanan (total ${next} px) karena merespons gaya.`);
    }
  }
  function reset() {
    setSide("a");
    setCrateX(0);
    setMessage("Belum ada gaya diterapkan.");
  }

  return (
    <LabShell
      chip="Fisika sederhana"
      instruction="Pilih Static atau Dynamic lalu terapkan gaya dorong. Static tidak digerakkan simulasi fisika; Dynamic merespons gaya dan berpindah posisi."
      onReset={reset}
      note="Dinding dan peti adalah simulasi visual. Pada engine, body static/dynamic diatur oleh physics engine."
    >
      <SideChooser pair={pair} side={side} onChange={choose}>
        <button type="button" className="primary-button" onClick={push}>Terapkan gaya dorong</button>
      </SideChooser>
      <div className="lab-stage game-arena physics-arena">
        <span className="arena-label">TEKAN GAYA →</span>
        <div className="physics-floor"/>
        <div className={`physics-wall ${side === "a" ? "is-active" : ""}`}><span>STATIC</span></div>
        <div className={`physics-crate ${side === "b" ? "is-active" : ""}`} style={{ left: percentX(140 + crateX) }}><span>DYNAMIC</span>📦</div>
      </div>
      <LabStatus tone={side === "a" ? "neutral" : "good"}>{message}</LabStatus>
    </LabShell>
  );
}

export function LocalWorldLab({ pair }: { pair: Pair }) {
  const [side, setSide] = useState<"a" | "b">("a");
  const [parentX, setParentX] = useState(40);
  const localX = 55;
  const worldX = parentX + localX;

  function reset() {
    setSide("a");
    setParentX(40);
  }

  return (
    <LabShell
      chip="Koordinat relatif"
      instruction="Geser posisi karakter. Local Space mengukur titik dari induk/karakter (tetap 55 px); World Space mengukur posisi yang sama dari titik nol dunia (berubah mengikuti karakter)."
      onReset={reset}
      note="Contoh translasi murni. Jika induk berotasi atau berskala, perlu transform/matriks, bukan sekadar penjumlahan."
    >
      <SideChooser pair={pair} side={side} onChange={setSide} />
      <label className="lab-slider">Posisi karakter di dunia
        <input type="range" min="0" max="140" step="5" value={parentX} onChange={e => setParentX(Number(e.target.value))} aria-label="Posisi karakter di dunia"/>
        <output>{parentX}px</output>
      </label>
      <div className="lab-stage game-arena coords-arena">
        <span className="axis-origin">0 · asal dunia</span>
        {side === "a" && <div className="local-line" style={{ left: percentX(parentX), width: percentX(localX) }}><span>local +{localX}</span></div>}
        {side === "b" && <div className="world-line" style={{ left: 0, width: percentX(worldX) }}><span>world {worldX}</span></div>}
        <div className="coords-parent" style={{ left: percentX(parentX) }}>KARAKTER</div>
        <div className="coords-child" style={{ left: percentX(worldX) }}>SENJATA</div>
        <div className="coords-readout">
          <span className={side === "a" ? "is-active" : ""}>localPoint: ({localX}, 0)</span>
          <span className={side === "b" ? "is-active" : ""}>worldPoint: ({worldX}, 0)</span>
        </div>
      </div>
      <LabStatus>
        {side === "a"
          ? `Local Space: senjata berjarak ${localX}px dari karakter. Nilai lokal tetap (${localX}, 0) meskipun karakter bergeser ke x=${parentX}.`
          : `World Space: posisi senjata di dunia = x karakter ${parentX} + local ${localX} = (${worldX}, 0).`}
      </LabStatus>
    </LabShell>
  );
}

export function CollisionTriggerLab({ pair }: { pair: Pair }) {
  const playerWidth = 36;
  const wallX = 120;
  const zoneEnd = 170;
  const [side, setSide] = useState<"a" | "b">("a");
  const [rawX, setRawX] = useState(0);
  const maxBeforeWall = wallX - playerWidth;
  const shownX = side === "a" ? Math.min(rawX, maxBeforeWall) : rawX;
  const blocked = side === "a" && rawX > maxBeforeWall;
  const triggered = side === "b" && rawX + playerWidth > wallX && rawX < zoneEnd;

  function choose(next: "a" | "b") {
    setSide(next);
    setRawX(0);
  }
  function reset() {
    setSide("a");
    setRawX(0);
  }

  return (
    <LabShell
      chip="Arena tabrakan"
      instruction="Geser pemain ke kanan. Collision berupa tembok padat yang menghentikan gerak; Trigger berupa area deteksi yang memberi event checkpoint tanpa menghalangi pemain."
      onReset={reset}
      note="Collision & Trigger adalah perilaku collider. Contoh ini simulasi aturan gerak sederhana di arena 320 px."
    >
      <SideChooser pair={pair} side={side} onChange={choose} />
      <label className="lab-slider">Posisi pemain
        <input type="range" min="0" max="240" value={rawX} onChange={e => setRawX(Number(e.target.value))} aria-label="Posisi pemain"/>
        <output>{shownX}px</output>
      </label>
      <div className="lab-stage game-arena collision-arena">
        {side === "a"
          ? <div className="collision-wall" style={{ left: `${(wallX / 320) * 100}%` }}><span>COLLISION</span></div>
          : <div className="trigger-zone" style={{ left: `${(wallX / 320) * 100}%`, width: `${((zoneEnd - wallX) / 320) * 100}%` }}><span>TRIGGER · checkpoint</span></div>}
        <div className={`collision-player ${blocked ? "is-blocked" : ""}`} style={{ left: `${(shownX / 320) * 100}%` }}>🏃</div>
        <div className="collision-floor"/>
        <span className="collision-flag">{side === "a" ? (blocked ? "TERHENTI" : "bergerak bebas") : triggered ? "CHECKPOINT AKTIF" : "melewati zona"}</span>
      </div>
      <LabStatus tone={side === "a" && blocked ? "bad" : side === "b" && triggered ? "good" : "neutral"}>
        {side === "a"
          ? blocked ? `Collision: tembok padat menghentikan pemain di x=${maxBeforeWall}; pemain tidak dapat menembus.` : "Collision: pemain bergerak bebas sampai menyentuh tembok di x=120."
          : triggered ? "Trigger: pemain masuk area checkpoint dan event dipanggil, tetapi gerak tidak dihentikan." : "Trigger: area deteksi ada di x=120–170. Geser pemain melewatinya untuk memicu checkpoint."}
      </LabStatus>
    </LabShell>
  );
}

export function KinematicsLab({ pair }: { pair: Pair }) {
  const [side, setSide] = useState<"a" | "b">("a");
  const [time, setTime] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setTime(value => Math.min(2, Number((value + 0.05).toFixed(2))));
    }, 60);
    return () => clearInterval(id);
  }, [running]);
  useEffect(() => {
    if (time >= 2 && running) setRunning(false);
  }, [time, running]);

  function choose(next: "a" | "b") {
    setSide(next);
    setRunning(false);
    setTime(0);
  }
  function play() {
    setTime(0);
    setRunning(true);
  }
  function reset() {
    setSide("a");
    setTime(0);
    setRunning(false);
  }
  function manual(value: number) {
    setRunning(false);
    setTime(value);
  }

  const position = side === "a" ? 90 * time : 45 * time * time;
  const speed = side === "a" ? 90 : 90 * time;

  return (
    <LabShell
      chip="Simulasi gerak"
      instruction="Geser waktu atau klik Putar waktu. Velocity berarti kecepatan tetap sehingga posisi bertambah linear; Acceleration berarti kecepatan berubah sehingga posisi bertambah makin cepat."
      onReset={reset}
      note="Skala ilustrasi: v = 90 px/s dan a = 90 px/s². Pada t = 2 s, kedua contoh sama-sama menempuh 180 px."
    >
      <SideChooser pair={pair} side={side} onChange={choose}>
        <button type="button" className="primary-button" onClick={play} disabled={running}>Putar waktu</button>
      </SideChooser>
      <label className="lab-slider">Waktu (detik)
        <input type="range" min="0" max="2" step="0.1" value={time} onChange={e => manual(Number(e.target.value))} aria-label="Waktu simulasi"/>
        <output>{time.toFixed(1)}s</output>
      </label>
      <div className="lab-stage game-arena kinematics-arena">
        <span className="arena-label">{side === "a" ? "v konstan = 90 px/s" : "a = 90 px/s² · v berubah"}</span>
        <div className="kinematics-runway">
          <div className="kinematics-dot" style={{ left: `${Math.min(100, (position / 180) * 100)}%` }}>{side === "a" ? "→" : "⇢"}</div>
        </div>
        <div className="kinematics-readout">
          <div><span>Posisi x</span><strong>{position.toFixed(1)} px</strong></div>
          <div><span>{side === "a" ? "Kecepatan v" : "Kecepatan sesaat v"}</span><strong>{speed.toFixed(1)} px/s</strong></div>
          <div><span>{side === "a" ? "Rumus" : "Rumus"}</span><code>{side === "a" ? "x = 90t" : "x = ½·90·t²"}</code></div>
        </div>
      </div>
      <LabStatus>
        {side === "a"
          ? `Velocity: kecepatan tetap 90 px/s. Pada t=${time.toFixed(1)}s, posisi x=${position.toFixed(1)}px (naik linear).`
          : `Acceleration: percepatan 90 px/s². Pada t=${time.toFixed(1)}s, kecepatan ${speed.toFixed(1)}px/s dan posisi x=${position.toFixed(1)}px (naik kuadratik).`}
      </LabStatus>
    </LabShell>
  );
}
