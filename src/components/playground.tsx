"use client";
import type { ComponentType } from "react";
import { useState } from "react";
import { Play, RotateCcw } from "lucide-react";
import type { DemoType, Pair } from "@/lib/data";
import { EncryptionLab, RateLimitLab } from "./concept-labs";
import { BounceSpringLab, RotateLab, TweenKeyframeLab } from "./motion-labs";
import { FitFillLab, FlexGridLab, PositionLab, StickyFixedLab, WidthMaxLab } from "./layout-labs";
import { LifecycleLab, LoadingLab, PointerLab, ThemeLab } from "./state-labs";
import { ClientServerLab, CopyLab, DeleteLab, MutableImmutableLab, StackLab, SyncAsyncLab, TransformLab } from "./programming-labs";
import { AuthLab, EncodeLab, HttpLab, OnlineLab, TransferLab } from "./network-labs";
import { CollisionTriggerLab, HitboxHurtboxLab, KinematicsLab, LocalWorldLab, SpawnDespawnLab, StaticDynamicLab } from "./game-labs";
import { AccessLab, IncludeExcludeLab, ParentChildLab, RelationLab, UnionIntersectionLab, VisibilityLab } from "./pattern-labs";
import {
  AlternateLab, BezierStepsLab, BlurBackdropLab, CrossfadeMorphLab, DurationDelayLab, FillModeLab,
  LoadRevealLab, OpacityVisibilityLab, ParallaxLab, ProgressLab, RipplePulseLab, ShakeBounceFeedbackLab,
  StaggerSimultaneousLab, TransformPerformanceLab, TransitionLab,
} from "./effect-labs";
import {
  AccordionTabsLab, CheckboxToggleLab, ContextMenuLab, DropdownMenuSelectLab, ModalDrawerLab,
  PaginationInfiniteLab, PopoverTooltipLab, SelectComboboxLab, SingleMultiSelectLab, ToastBannerLab,
} from "./component-labs";
import {
  EffectOrderLab, EqualityLab, FindFilterLab, HashEncryptLab, LetConstLab, MapForEachLab,
  MemoCallbackLab, PutPatchLab, RafIntervalLab, SliceSpliceLab, SomeEveryLab, SsrCsrLab,
  Status401403Lab, StorageLab,
} from "./function-labs";
import { CodeExtraLab, ComponentsExtraLab, GameExtraLab, LayoutExtraLab, NetworkExtraLab, PatternExtraLab, StateExtraLab } from "./extra-labs";
import { ConceptQuizLab } from "./learning-widgets";

const instructions: Record<string, string> = {
  fade: "Pilih sisi A atau B, lalu klik Putar. Amati perubahan transparansi tanpa perubahan posisi.",
  slide: "Pilih arah masuk atau keluar, lalu klik Putar. Objek yang sama bergerak pada sumbu horizontal.",
  scale: "Pilih pembesaran atau pengecilan, lalu klik Putar. Perhatikan ukuran visual objek.",
  ease: "Pilih kurva, lalu klik Putar. Bandingkan kecepatan awal dan akhir pada lintasan dan durasi yang sama.",
  layout: "Pilih Padding atau Margin, lalu geser pengatur jarak. Area ungu menunjukkan ruang di dalam atau di luar border.",
  sort: "Pilih Ascending atau Descending. Angka yang sama akan diurutkan dari arah berbeda.",
  expand: "Pilih Expand atau Collapse untuk membuka dan menutup jawaban pada kartu yang sama.",
  toggle: "Pilih status A atau B, lalu coba kontrolnya. Perhatikan perubahan perilaku, bukan hanya tampilannya.",
  queue: "Masukkan beberapa item, lalu keluarkan satu per satu. Pilih FIFO atau LIFO untuk mengubah urutan pengambilan.",
};

function VisualPlayground({pair}:{pair:Pair}) {
  const [side,setSide]=useState<"a"|"b">("a");
  const [running,setRunning]=useState(false);
  const [iteration,setIteration]=useState(0);
  const [speed,setSpeed]=useState("1");
  const [queue,setQueue]=useState([1,2,3]);
  const [removed,setRemoved]=useState<number|null>(null);
  const [clicked,setClicked]=useState(false);
  const [spacing,setSpacing]=useState(24);
  const demo=pair.demo;
  const animated = ["fade","slide","scale","ease"].includes(demo||"");
  function reset(){setSide("a");setSpeed("1");setSpacing(24);setRunning(false);setIteration(v=>v+1);setQueue([1,2,3]);setRemoved(null);setClicked(false);}
  const isB=side==="b";
  const style = { "--duration": `${1.2/Number(speed)}s` } as React.CSSProperties;
  return <section className="playground" id="playground" data-demo={demo}><div className="section-heading"><h2><span className="live-dot"/> Playground interaktif</h2><span className="section-chip">Coba langsung</span></div>
    <p className="demo-instructions playground-instructions">{instructions[demo||""]}</p>
    <div className="playground-toolbar"><div className="segmented"><button onClick={()=>{setSide("a");setRunning(false);setClicked(false);}} aria-pressed={!isB} className={!isB?"selected":""}>{pair.a}</button><button onClick={()=>{setSide("b");setRunning(false);setClicked(false);}} aria-pressed={isB} className={isB?"selected":""}>{pair.b}</button></div>{animated&&<label className="speed">Kecepatan <select value={speed} onChange={e=>setSpeed(e.target.value)}><option value=".5">0.5×</option><option value="1">1×</option><option value="2">2×</option></select></label>}</div>
    {demo==="layout"&&<label className="spacing-control">Jarak <input type="range" min="0" max="40" value={spacing} onChange={e=>setSpacing(Number(e.target.value))} aria-label="Jarak"/><output>{spacing} px</output></label>}
    <div className="demo-stage" style={style} key={iteration}>
      {["fade","slide","scale","ease"].includes(demo||"")&&<div className={`motion-track ${demo==="ease"?"with-track":""}`}><div className={`demo-object ${running?`animate-${demo}-${side}`:""}`} style={demo==="ease"?{animationTimingFunction:pair.a==="Linear"?isB?"ease-in-out":"linear":isB?"ease-out":"ease-in"}:{}}>✳</div>{demo==="ease"&&<div className="track-labels"><span>Mulai</span><span>Selesai</span></div>}</div>}
      {demo==="layout"&&<div className="box-model"><span className="box-label">Container</span><div className={isB?"box-margin":"box-padding"} style={isB?{margin:spacing}:{padding:spacing}}><span>Konten</span></div><span className="box-caption">{isB?`Margin: ${spacing}px di luar border`:`Padding: ${spacing}px di dalam border`}</span></div>}
      {demo==="sort"&&<div className="sort-bars">{(isB?[9,7,5,3,1]:[1,3,5,7,9]).map(n=><div key={n} style={{height:35+n*12}}><span>{n}</span></div>)}</div>}
      {demo==="expand"&&<div className="accordion-demo"><div>Bagaimana LexiPair membantu? <span>{isB?"+":"−"}</span></div>{!isB&&<p>Bandingkan istilah berdampingan, baca contoh penggunaan, lalu coba sendiri melalui playground.</p>}</div>}
      {demo==="toggle"&&<div className="toggle-demo">{pair.a==="Enabled"?<button className="primary-button" disabled={isB} onClick={()=>setClicked(true)}>{isB?"Tidak dapat diklik":clicked?"Berhasil diklik ✓":"Coba klik saya"}</button>:pair.a==="Checked"?<label><input type="checkbox" checked={!isB} onChange={()=>setSide(isB?"a":"b")}/> Pilihan {isB?"belum dipilih":"sudah dipilih"}</label>:<><div className="demo-object" hidden={isB}>✳</div>{isB&&<span>Elemen disembunyikan (hidden)</span>}</>}</div>}
      {demo==="queue"&&<div className="queue-demo"><div className="queue-items">{queue.length?queue.map(n=><span key={n}>{n}</span>):<p>Antrean kosong. Tambahkan item baru.</p>}</div><div className="queue-actions"><button className="secondary-button" onClick={()=>setQueue(q=>[...q,Math.max(0,...q)+1])}>+ Masukkan</button><button className="primary-button" disabled={!queue.length} onClick={()=>{setRemoved(isB?queue[queue.length-1]:queue[0]);setQueue(q=>isB?q.slice(0,-1):q.slice(1));}}>Keluarkan {isB?"terakhir":"pertama"}</button></div><p aria-live="polite">{removed!==null?`Item ${removed} dikeluarkan.`:"Item 1 masuk paling awal."}</p></div>}
    </div>
    <div className="playground-bottom"><p aria-live="polite">{isB?pair.defB:pair.defA}</p><div>{animated&&<button className="primary-button" onClick={()=>{setIteration(v=>v+1);setRunning(true);}}><Play size={14}/> Putar</button>}<button className="secondary-button" aria-label="Reset demo" onClick={reset}><RotateCcw size={17}/> Reset</button></div></div>
    {animated&&<p className="motion-note">Preferensi kurangi gerakan pada perangkat akan langsung menampilkan keadaan akhir.</p>}
  </section>;
}

function VisualLab({ pair }: { pair: Pair }) {
  return <VisualPlayground pair={pair} />;
}

const labs: Record<DemoType, ComponentType<{ pair: Pair }>> = {
  fade: VisualLab, slide: VisualLab, ease: VisualLab, scale: VisualLab,
  layout: VisualLab, sort: VisualLab, expand: VisualLab, toggle: VisualLab, queue: VisualLab,
  rate: RateLimitLab, crypto: EncryptionLab,
  bounce: BounceSpringLab, tween: TweenKeyframeLab, rotate: RotateLab,
  fit: FitFillLab, position: PositionLab, arrangement: FlexGridLab, sticky: StickyFixedLab, width: WidthMaxLab,
  lifecycle: LifecycleLab, pointer: PointerLab, loading: LoadingLab, theme: ThemeLab,
  sync: SyncAsyncLab, data: MutableImmutableLab, copy: CopyLab, "client-server": ClientServerLab,
  stack: StackLab, transform: TransformLab, delete: DeleteLab,
  transfer: TransferLab, http: HttpLab, auth: AuthLab, encode: EncodeLab, online: OnlineLab,
  spawn: SpawnDespawnLab, hitbox: HitboxHurtboxLab, physics: StaticDynamicLab, coordinates: LocalWorldLab,
  collision: CollisionTriggerLab, kinematics: KinematicsLab,
  filters: IncludeExcludeLab, sets: UnionIntersectionLab, dom: ParentChildLab, relation: RelationLab,
  access: AccessLab, visibility: VisibilityLab,
  transition: TransitionLab, duration: DurationDelayLab, alternate: AlternateLab, bezier: BezierStepsLab,
  "transform-perf": TransformPerformanceLab, opacity: OpacityVisibilityLab, blur: BlurBackdropLab,
  morph: CrossfadeMorphLab, ripple: RipplePulseLab, stagger: StaggerSimultaneousLab, progress: ProgressLab,
  fillmode: FillModeLab, reveal: LoadRevealLab, parallax: ParallaxLab, "fb-bounce": ShakeBounceFeedbackLab,
  "select-combobox": SelectComboboxLab, "menu-select": DropdownMenuSelectLab,
  "popover-tooltip": PopoverTooltipLab, "accordion-tabs": AccordionTabsLab, "modal-drawer": ModalDrawerLab,
  "toast-banner": ToastBannerLab, "single-multi": SingleMultiSelectLab, "context-menu": ContextMenuLab,
  "checkbox-switch": CheckboxToggleLab, "pagination-scroll": PaginationInfiniteLab,
  "map-foreach": MapForEachLab, "slice-splice": SliceSpliceLab, "find-filter": FindFilterLab,
  "some-every": SomeEveryLab, "effect-order": EffectOrderLab, "memo-callback": MemoCallbackLab,
  "let-const": LetConstLab, equality: EqualityLab, "raf-interval": RafIntervalLab, "hash-encrypt": HashEncryptLab,
  storage: StorageLab, "ssr-csr": SsrCsrLab, "status-401-403": Status401403Lab, "put-patch": PutPatchLab,
  "layout-extra": LayoutExtraLab, "state-extra": StateExtraLab, "code-extra": CodeExtraLab,
  "network-extra": NetworkExtraLab, "game-extra": GameExtraLab, "pattern-extra": PatternExtraLab,
  "components-extra": ComponentsExtraLab, "concept-quiz": ConceptQuizLab,
};

export function Playground({ pair }: { pair: Pair }) {
  const Lab = labs[pair.demo];
  return <Lab pair={pair} />;
}
