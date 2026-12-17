"use client";
import { useState } from "react";
import { Play, RotateCcw } from "lucide-react";
import type { Pair } from "@/lib/data";
export function Playground({pair}:{pair:Pair}) {
  const [side,setSide]=useState<"a"|"b">("a");
  const [running,setRunning]=useState(false);
  const [iteration,setIteration]=useState(0);
  const [speed,setSpeed]=useState("1");
  const [queue,setQueue]=useState([1,2,3]);
  const [removed,setRemoved]=useState<number|null>(null);
  const [clicked,setClicked]=useState(false);
  const demo=pair.demo;
  function reset(){setRunning(false);setIteration(v=>v+1);setQueue([1,2,3]);setRemoved(null);setClicked(false);}
  const isB=side==="b";
  const style = { "--duration": `${1.2/Number(speed)}s` } as React.CSSProperties;
  return <section className="playground"><div className="section-heading"><h2><span className="live-dot"/> Playground interaktif</h2><span className="small-label">COBA LANGSUNG</span></div>
    <div className="playground-toolbar"><div className="segmented"><button onClick={()=>{setSide("a");setRunning(false);}} aria-pressed={!isB} className={!isB?"selected":""}>{pair.a}</button><button onClick={()=>{setSide("b");setRunning(false);}} aria-pressed={isB} className={isB?"selected":""}>{pair.b}</button></div><label className="speed">Kecepatan <select value={speed} onChange={e=>setSpeed(e.target.value)}><option value=".5">0.5×</option><option value="1">1×</option><option value="2">2×</option></select></label></div>
    <div className="demo-stage" style={style} key={iteration}>
      {["fade","slide","scale","ease"].includes(demo||"")&&<div className={`motion-track ${demo==="ease"?"with-track":""}`}><div className={`demo-object ${running?`animate-${demo}-${side}`:""}`} style={demo==="ease"?{animationTimingFunction:pair.a==="Linear"?isB?"ease-in-out":"linear":isB?"ease-out":"ease-in"}:{}}>✳</div>{demo==="ease"&&<div className="track-labels"><span>Mulai</span><span>Selesai</span></div>}</div>}
      {demo==="layout"&&<div className="box-model"><span className="box-label">Container</span><div className={isB?"box-margin":"box-padding"}><span>Konten</span></div><span className="box-caption">{isB?"Margin: 24px di luar border":"Padding: 24px di dalam border"}</span></div>}
      {demo==="sort"&&<div className="sort-bars">{(isB?[9,7,5,3,1]:[1,3,5,7,9]).map(n=><div key={n} style={{height:35+n*12}}><span>{n}</span></div>)}</div>}
      {demo==="expand"&&<div className="accordion-demo"><div>Bagaimana LexiPair membantu? <span>{isB?"+":"−"}</span></div>{!isB&&<p>Bandingkan istilah berdampingan, baca contoh penggunaan, lalu coba sendiri melalui playground.</p>}</div>}
      {demo==="toggle"&&<div className="toggle-demo">{pair.a==="Enabled"?<button className="primary-button" disabled={isB} onClick={()=>setClicked(true)}>{isB?"Tidak dapat diklik":clicked?"Berhasil diklik ✓":"Coba klik saya"}</button>:pair.a==="Checked"?<label><input type="checkbox" checked={!isB} onChange={()=>setSide(isB?"a":"b")}/> Pilihan {isB?"belum dipilih":"sudah dipilih"}</label>:<><div className="demo-object" hidden={isB}>✳</div>{isB&&<span>Elemen disembunyikan (hidden)</span>}</>}</div>}
      {demo==="queue"&&<div className="queue-demo"><div className="queue-items">{queue.length?queue.map(n=><span key={n}>{n}</span>):<p>Antrean kosong. Tambahkan item baru.</p>}</div><div className="queue-actions"><button className="secondary-button" onClick={()=>setQueue(q=>[...q,Math.max(0,...q)+1])}>+ Masukkan</button><button className="primary-button" disabled={!queue.length} onClick={()=>{setRemoved(isB?queue[queue.length-1]:queue[0]);setQueue(q=>isB?q.slice(0,-1):q.slice(1));}}>Keluarkan {isB?"terakhir":"pertama"}</button></div><p aria-live="polite">{removed!==null?`Item ${removed} dikeluarkan.`:"Item 1 masuk paling awal."}</p></div>}
    </div>
    <div className="playground-bottom"><p>{isB?pair.defB:pair.defA}</p><div>{["fade","slide","scale","ease"].includes(demo||"")&&<button className="primary-button" onClick={()=>{setIteration(v=>v+1);setRunning(true);}}><Play size={14}/> Putar</button>}<button className="icon-button" aria-label="Reset demo" onClick={reset}><RotateCcw size={17}/></button></div></div>
    <p className="motion-note">Preferensi kurangi gerakan pada perangkat akan menonaktifkan animasi.</p>
  </section>;
}
