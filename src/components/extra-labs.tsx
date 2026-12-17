"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import type { Pair } from "@/lib/data";
import { LabShell, LabStatus, SideChooser } from "./lab-ui";

function ActionChooser({ pair, side, onChange, onClick, children }: { pair: Pair; side: "a" | "b"; onChange: (side: "a" | "b") => void; onClick: () => void; children: ReactNode }) {
  return <SideChooser pair={pair} side={side} onChange={onChange}><button type="button" className="primary-button" data-demo-action onClick={onClick}>{children}</button></SideChooser>;
}
function Stage({ children }: { children: ReactNode }) {
  return <div className="lab-stage ex-stage">{children}</div>;
}

/* ---------------- Layout & CSS ---------------- */
export function LayoutExtraLab({ pair }: { pair: Pair }) {
  switch (pair.a) {
    case "Display None": return <DisplayNoneLab pair={pair}/>;
    case "Content Box": return <BoxSizingLab pair={pair}/>;
    case "Gap": return <GapMarginLab pair={pair}/>;
    case "Rem": return <RemEmLab pair={pair}/>;
    case "Border": return <BorderOutlineLab pair={pair}/>;
    default: return <OverflowLab pair={pair}/>;
  }
}
function DisplayNoneLab({ pair }: { pair: Pair }) {
  const [side,setSide]=useState<"a"|"b">("a"); const [hidden,setHidden]=useState(false);
  const style: CSSProperties = side==="a" ? {display:hidden?"none":undefined} : {visibility:hidden?"hidden":undefined};
  return <LabShell chip="CSS layout" instruction="Sembunyikan panel untuk melihat apakah ruang layoutnya ikut hilang atau tetap disediakan." onReset={()=>{setSide("a");setHidden(false);}} note="Opacity tidak menghapus ruang; display none dan unmount menghapusnya.">
    <ActionChooser pair={pair} side={side} onChange={setSide} onClick={()=>setHidden(v=>!v)}>{hidden?"Tampilkan panel":"Sembunyikan panel"}</ActionChooser>
    <Stage><div className="ex-doc"><p>Paragraf atas</p><div className="ex-panel" style={style}>Panel notifikasi</div><p>Paragraf bawah</p></div></Stage>
    <LabStatus>{side==="a" ? (hidden?"Display none: panel hilang dari layout; paragraf bawah naik mengisi ruang.":"Display none siap; panel masih terlihat dan memakan ruang.") : (hidden?"Visibility hidden: panel tak terlihat, tetapi ruang setinggi 56px tetap ada.":"Visibility hidden siap; panel masih terlihat.")}</LabStatus>
  </LabShell>;
}
function BoxSizingLab({ pair }: { pair: Pair }) {
  const [side,setSide]=useState<"a"|"b">("a"); const [width,setWidth]=useState(200); const [pad,setPad]=useState(12);
  const total = side==="a" ? width + pad*2 + 4 : width;
  return <LabShell chip="box-sizing" instruction="Geser width lalu ubah padding. Content box menambah padding dan border di luar width; border box memasukkannya ke dalam width." onReset={()=>{setSide("a");setWidth(200);setPad(12);}} note="Border 2px dihitung di kedua sisi.">
    <SideChooser pair={pair} side={side} onChange={setSide}><button type="button" className="primary-button" data-demo-action onClick={()=>setPad(p=>p===12?20:12)}>{pad===12?"Ubah padding → 20px":"Kembalikan padding → 12px"}</button></SideChooser>
    <label className="lab-slider">Width<input type="range" min="140" max="260" step="10" value={width} onChange={e=>setWidth(Number(e.target.value))} aria-label="Width"/><output>{width}px</output></label>
    <Stage><div className="ex-box" style={{width,padding:pad,border:"2px solid var(--accent)",boxSizing:side==="a"?"content-box":"border-box"}}>Konten</div><code className="ex-pill">Lebar total: {total}px</code></Stage>
    <LabStatus>{side==="a" ? `Content box: width ${width}px + padding ${pad*2}px + border 4px = total ${total}px.` : `Border box: width ${width}px sudah mencakup padding ${pad*2}px dan border 4px; total tetap ${total}px.`}</LabStatus>
  </LabShell>;
}
function GapMarginLab({ pair }: { pair: Pair }) {
  const [side,setSide]=useState<"a"|"b">("a"); const [amount,setAmount]=useState(12); const [guide,setGuide]=useState(false);
  return <LabShell chip="Spacing" instruction="Atur jarak. Gap hanya memberi ruang di antara item; margin dimiliki tiap item sehingga bisa menambah ruang di tepi." onReset={()=>{setSide("a");setAmount(12);setGuide(false);}} note="Gunakan gap untuk jarak antar-item di flex/grid.">
    <ActionChooser pair={pair} side={side} onChange={setSide} onClick={()=>setGuide(v=>!v)}>{guide?"Sembunyikan penanda tepi":"Tampilkan penanda tepi"}</ActionChooser>
    <label className="lab-slider">Jarak<input type="range" min="0" max="24" step="4" value={amount} onChange={e=>setAmount(Number(e.target.value))} aria-label="Jarak"/><output>{amount}px</output></label>
    <Stage><div className={`ex-row ex-gap-guide ${guide?"is-guide":""}`} style={side==="a"?{gap:amount}:{gap:0}}>{["A","B","C"].map((item,i)=><span key={item} className="ex-pill" style={side==="b"?{marginRight:amount}:undefined}>{item}</span>)}</div></Stage>
    <LabStatus>{guide ? (side==="a" ? `Gap: ${amount}px hanya berada di antara 3 kartu; tepi kiri dan kanan bersih.` : `Margin: setiap kartu membawa margin-kanan ${amount}px; kartu terakhir tetap menyisakan ruang di tepi.`) : (side==="a"?"Gap siap; atur jarak untuk melihat ruang antar-item.":"Margin siap; atur jarak untuk melihat margin pada tiap item.")}</LabStatus>
  </LabShell>;
}
function RemEmLab({ pair }: { pair: Pair }) {
  const [side,setSide]=useState<"a"|"b">("a"); const [parent,setParent]=useState(20); const [root,setRoot]=useState(16);
  const size = side==="a" ? 1.5*root : 1.5*parent;
  return <LabShell chip="Satuan relatif" instruction="Geser ukuran font induk dan ubah root. Rem selalu mengikuti root 16/20px; em mengikuti font induk yang sedang dipakai." onReset={()=>{setSide("a");setParent(20);setRoot(16);}} note="Root default browser 16px. Rem lebih stabil untuk skala global.">
    <SideChooser pair={pair} side={side} onChange={setSide}><button type="button" className="primary-button" data-demo-action onClick={()=>setRoot(r=>r===16?20:16)}>Root: {root}px → ubah</button></SideChooser>
    <label className="lab-slider">Font induk<input type="range" min="12" max="24" step="2" value={parent} onChange={e=>setParent(Number(e.target.value))} aria-label="Font induk"/><output>{parent}px</output></label>
    <Stage><div className="ex-font-parent" style={{fontSize:parent}}><span style={{fontSize:side==="a"?"1.5rem":"1.5em"}}>Teks 1.5{side==="a"?"rem":"em"}</span><code className="ex-pill">{size}px</code></div></Stage>
    <LabStatus>{side==="a" ? `Rem: 1.5 × root ${root}px = ${size}px; perubahan root menjadi ${root}px langsung mengubah ukuran, sedangkan font induk ${parent}px tidak berpengaruh.` : `Em: 1.5 × font induk ${parent}px = ${size}px; root ${root}px tidak memengaruhi em, tetapi ukuran induk berpengaruh.`}</LabStatus>
  </LabShell>;
}
function BorderOutlineLab({ pair }: { pair: Pair }) {
  const [side,setSide]=useState<"a"|"b">("a"); const [thick,setThick]=useState(4); const [shown,setShown]=useState(false);
  return <LabShell chip="Garis & layout" instruction="Tampilkan garis. Border ikut menambah lebar layout kotak; outline digambar di luar tanpa mengubah ukuran layout." onReset={()=>{setSide("a");setThick(4);setShown(false);}} note="Gunakan outline/box-shadow untuk fokus agar layout tidak bergeser.">
    <ActionChooser pair={pair} side={side} onChange={setSide} onClick={()=>setShown(v=>!v)}>{shown?"Sembunyikan garis":"Tampilkan garis"}</ActionChooser>
    <label className="lab-slider">Tebal garis<input type="range" min="1" max="6" value={thick} onChange={e=>setThick(Number(e.target.value))} aria-label="Tebal garis"/><output>{thick}px</output></label>
    <Stage><div className="ex-box" style={{width:160,boxSizing:"content-box",border:shown&&side==="a"?`${thick}px solid var(--accent)`:"none",outline:shown&&side==="b"?`${thick}px solid var(--pink)`:"none"}}>Tombol</div><code className="ex-pill">Lebar layout: {shown&&side==="a"?160+thick*2:160}px</code></Stage>
    <LabStatus>{shown ? (side==="a" ? `Border: garis ${thick}px menambah lebar layout menjadi ${160+thick*2}px.` : `Outline: garis ${thick}px tampil di luar kotak, tetapi lebar layout tetap 160px.`) : (side==="a"?"Border belum ditampilkan.":"Outline belum ditampilkan.")}</LabStatus>
  </LabShell>;
}
function OverflowLab({ pair }: { pair: Pair }) {
  const [side,setSide]=useState<"a"|"b">("a"); const [tall,setTall]=useState(false);
  const lines = Array.from({length:6},(_,i)=>`Baris konten ${i+1}`);
  return <LabShell chip="Scroll & overflow" instruction="Perbesar kotak atau biarkan memotong konten. Overflow hidden memotong tanpa scrollbar; overflow auto menampilkan scrollbar saat konten meluap." onReset={()=>{setSide("a");setTall(false);}} note="overflow auto adalah pilihan aman agar konten tidak hilang diam-diam.">
    <ActionChooser pair={pair} side={side} onChange={setSide} onClick={()=>setTall(v=>!v)}>{tall?"Perkecil kotak":"Perbesar kotak"}</ActionChooser>
    <Stage><div className="ex-scroll-box" style={{height:tall?150:68,overflowY:side==="a"?"hidden":"auto"}}>{lines.map(line=><p key={line}>{line}</p>)}</div></Stage>
    <LabStatus>{tall ? (side==="a" ? "Overflow hidden: kotak cukup tinggi, semua 6 baris terlihat." : "Overflow auto: semua 6 baris terlihat dan scrollbar tidak diperlukan.") : (side==="a" ? "Overflow hidden: tinggi 68px memotong 6 baris tanpa scrollbar; sisanya tidak bisa diakses." : "Overflow auto: tinggi 68px membuat area dapat digulir dengan scrollbar.")}</LabStatus>
  </LabShell>;
}

/* ---------------- UI State ---------------- */
export function StateExtraLab({ pair }: { pair: Pair }) {
  switch (pair.a) {
    case "Active": return <ActiveSelectedLab pair={pair}/>;
    case "Loading": return <LoadingDisabledLab pair={pair}/>;
    case "Empty State": return <EmptySkeletonLab pair={pair}/>;
    case "Error": return <ErrorWarningLab pair={pair}/>;
    default: return <FocusVisibleLab pair={pair}/>;
  }
}
function ActiveSelectedLab({ pair }: { pair: Pair }) {
  const [side,setSide]=useState<"a"|"b">("a"); const [on,setOn]=useState(false);
  return <LabShell chip="State interaksi" instruction="Tekan atau pilih item kedua. Active hilang setelah tekanan selesai; Selected tetap tersimpan sebagai pilihan." onReset={()=>{setSide("a");setOn(false);}} note="Active bersifat sesaat (:active); Selected menetap (aria-selected).">
    <ActionChooser pair={pair} side={side} onChange={setSide} onClick={()=>setOn(v=>!v)}>{on?"Lepas / batal pilih":"Tekan / pilih item kedua"}</ActionChooser>
    <Stage><div className="ex-row">{[0,1].map(i=><button key={i} type="button" className={`ex-pill ${i===1&&on?(side==="a"?"is-active":"is-selected"):""}`} aria-selected={side==="b"?i===1&&on:undefined}>{i===0?"Item 1":"Item 2"}</button>)}</div></Stage>
    <LabStatus>{side==="a" ? (on?"Active: item kedua tampak tertekan selama interaksi berlangsung; state ini sementara.":"Active belum aktif; klik untuk menekan item.") : (on?"Selected: item kedua tetap ditandai terpilih (aria-selected=true) sampai pilihan berubah.":"Selected belum dipilih; klik untuk memilih item kedua.")}</LabStatus>
  </LabShell>;
}
function LoadingDisabledLab({ pair }: { pair: Pair }) {
  const [side,setSide]=useState<"a"|"b">("a"); const [on,setOn]=useState(false);
  return <LabShell chip="Status kontrol" instruction="Loading menunjukkan proses yang sedang berjalan; Disabled menonaktifkan kontrol sehingga tidak bisa diklik atau difokus." onReset={()=>{setSide("a");setOn(false);}} note="Tombol sering loading sekaligus disabled untuk mencegah klik ganda, tetapi maknanya berbeda.">
    <ActionChooser pair={pair} side={side} onChange={setSide} onClick={()=>setOn(v=>!v)}>{side==="a"?(on?"Selesai memuat":"Mulai memuat"):(on?"Aktifkan tombol":"Nonaktifkan tombol")}</ActionChooser>
    <Stage>{side==="a" ? <button type="button" className="primary-button" aria-busy={on} disabled={on}><>{on && <span className="ex-spinner"/>}{on?"Memuat data…":"Kirim data"}</></button> : <button type="button" className="primary-button" disabled={on}>{on?"Tombol nonaktif":"Kirim data"}</button>}</Stage>
    <LabStatus>{side==="a" ? (on?"Loading: aria-busy=true dan spinner tampil selama proses; konten belum siap.":"Loading selesai; tombol kembali siap mengirim.") : (on?"Disabled: atribut disabled aktif; tombol tidak dapat diklik maupun difokus keyboard.":"Disabled: tombol aktif dan dapat digunakan.")}</LabStatus>
  </LabShell>;
}
function EmptySkeletonLab({ pair }: { pair: Pair }) {
  const [side,setSide]=useState<"a"|"b">("a"); const [loading,setLoading]=useState(false);
  return <LabShell chip="Kondisi daftar" instruction="Empty state menjelaskan data kosong dan menawarkan langkah; skeleton menandai data sedang dimuat. Klik tombol untuk mengubah keadaan." onReset={()=>{setSide("a");setLoading(false);}} note="Bedakan status kosong, memuat, dan error.">
    <ActionChooser pair={pair} side={side} onChange={setSide} onClick={()=>setLoading(v=>!v)}>{loading?(side==="a"?"Kosongkan lagi":"Tampilkan konten"):(side==="a"?"Muat data":"Mulai memuat")}</ActionChooser>
    <Stage>{side==="a" ? (loading?<div className="ex-card"><strong>3 bookmark tampil</strong><p>Data berhasil dimuat.</p></div>:<div className="ex-card is-empty"><strong>Belum ada bookmark</strong><p>Simpan istilah favorit untuk melihatnya di sini.</p></div>) : (loading?<div className="ex-skeleton"><span/><span/><span/></div>:<div className="ex-card"><strong>Data siap</strong><p>Tidak ada proses memuat yang berlangsung.</p></div>)}</Stage>
    <LabStatus>{side==="a" ? (loading?"Konten tersedia; empty state hanya muncul ketika daftar benar-benar kosong.":"Empty State: data kosong yang valid, dijelaskan lewat pesan dan ajakan mulai.") : (loading?"Skeleton: blok placeholder berbentuk kartu tampil selama data dimuat.":"Tidak sedang memuat; skeleton tidak ditampilkan.")}</LabStatus>
  </LabShell>;
}
function ErrorWarningLab({ pair }: { pair: Pair }) {
  const [side,setSide]=useState<"a"|"b">("a"); const [on,setOn]=useState(false);
  return <LabShell chip="Pesan status" instruction="Tampilkan pesan. Error menandai kegagalan yang menghentikan aksi; warning memperingatkan tetapi pengguna dapat tetap lanjut." onReset={()=>{setSide("a");setOn(false);}} note="Selalu sertakan teks dan ikon, jangan hanya warna.">
    <ActionChooser pair={pair} side={side} onChange={setSide} onClick={()=>setOn(v=>!v)}>{on?"Tutup pesan":(side==="a"?"Tampilkan error":"Tampilkan warning")}</ActionChooser>
    <Stage>{on ? (side==="a"?<div className="ex-alert is-error" role="alert"><strong>Gagal menyimpan</strong><p>Server mengembalikan 500. Perubahan belum tersimpan.</p><button type="button" className="secondary-button compact">Coba lagi</button></div>:<div className="ex-alert is-warn" role="status"><strong>Perubahan belum disimpan</strong><p>Kamu tetap bisa melanjutkan, tetapi perubahan bisa hilang.</p></div>) : <div className="ex-card"><strong>Editor artikel</strong><p>Belum ada pesan aktif.</p></div>}</Stage>
    <LabStatus>{on ? (side==="a"?"Error: kegagalan blocking; aksi tidak selesai dan pengguna perlu mencoba lagi.":"Warning: peringatan non-blocking; pengguna tetap dapat melanjutkan.") : (side==="a"?"Error belum ditampilkan.":"Warning belum ditampilkan.")}</LabStatus>
  </LabShell>;
}
function FocusVisibleLab({ pair }: { pair: Pair }) {
  const [side,setSide]=useState<"a"|"b">("a"); const [mode,setMode]=useState<"none"|"mouse"|"keyboard">("none");
  const ring = side==="a" ? mode!=="none" : mode==="keyboard";
  return <LabShell chip="Aksesibilitas fokus" instruction="Fokus lewat keyboard vs mouse. Focus menampilkan indikator untuk semua cara; Focus-Visible hanya menampilkan indikator saat keyboard." onReset={()=>{setSide("a");setMode("none");}} note="Gunakan :focus-visible agar pengguna mouse tidak melihat ring yang tidak perlu, tetapi pengguna keyboard tetap melihatnya.">
    <SideChooser pair={pair} side={side} onChange={next=>{setSide(next);setMode("none");}}>
      <button type="button" className="primary-button" data-demo-action onClick={()=>setMode(side==="a"?"mouse":"keyboard")}>{side==="a"?"Fokus via mouse":"Fokus via keyboard"}</button>
      {side==="b" && <button type="button" className="secondary-button" onClick={()=>setMode("mouse")}>Fokus via mouse</button>}
    </SideChooser>
    <Stage><button type="button" className={`ex-target ${ring?"is-ring":""}`}>Tombol aksi</button></Stage>
    <LabStatus>{side==="a" ? (mode==="none"?"Focus: belum ada fokus.":`Focus: mode ${mode}; outline muncul karena elemen memang menerima fokus.`) : mode==="keyboard" ? "Focus-visible: fokus berasal dari keyboard sehingga outline ditampilkan." : mode==="mouse" ? "Focus-visible: fokus berasal dari mouse sehingga outline tidak ditampilkan." : "Focus-visible: belum ada fokus."}</LabStatus>
  </LabShell>;
}

/* ---------------- Programming ---------------- */
export function CodeExtraLab({ pair }: { pair: Pair }) {
  switch (pair.a) {
    case "null": return <NullUndefinedLab pair={pair}/>;
    case "Promise.all": return <PromiseLab pair={pair}/>;
    case "useState": return <ReducerLab pair={pair}/>;
    case "useRef": return <RefStateLab pair={pair}/>;
    case "Props": return <PropsStateLab pair={pair}/>;
    case "any": return <AnyUnknownLab pair={pair}/>;
    case "flatMap": return <FlatMapLab pair={pair}/>;
    case "type": return <TypeInterfaceLab pair={pair}/>;
    default: return <TryCatchLab pair={pair}/>;
  }
}
function NullUndefinedLab({ pair }: { pair: Pair }) {
  const [side,setSide]=useState<"a"|"b">("a"); const [assigned,setAssigned]=useState(false);
  return <LabShell chip="Nilai kosong" instruction="Variabel belum diisi vs sengaja dikosongkan. Klik untuk memberi nilai dan lihat bedanya." onReset={()=>{setSide("a");setAssigned(false);}} note="typeof null adalah 'object'; undefined berarti belum ada nilai.">
    <ActionChooser pair={pair} side={side} onChange={setSide} onClick={()=>setAssigned(v=>!v)}>{assigned?"Kosongkan lagi":"Beri nilai 'Ayu'"}</ActionChooser>
    <Stage><div className="ex-code">{side==="a" ? `const user = ${assigned?"'Ayu'":"null"};` : `let user; ${assigned?"user = 'Ayu';":""}`}</div><div className="ex-card"><span>Nilai saat ini</span><strong>{assigned?"Ayu":side==="a"?"null":"undefined"}</strong><small>{assigned?"sudah diisi":(side==="a"?"sengaja dikosongkan":"belum diinisialisasi")}</small></div></Stage>
    <LabStatus>{assigned ? "Variabel sudah memiliki nilai 'Ayu'; null/undefined tidak lagi dipakai." : (side==="a"?"null: nilai kosong yang sengaja diberikan; typeof null menghasilkan 'object'.":"undefined: variabel belum diberi nilai atau properti tidak ada.")}</LabStatus>
  </LabShell>;
}
function PromiseLab({ pair }: { pair: Pair }) {
  const [side,setSide]=useState<"a"|"b">("a"); const [phase,setPhase]=useState<"idle"|"running"|"done">("idle"); const [result,setResult]=useState(""); const gen=useRef(0);
  useEffect(()=>()=>{gen.current++;},[]);
  async function run() {
    const current=++gen.current; setPhase("running"); setResult("");
    const ok=(nama:string)=>new Promise<string>(res=>setTimeout(()=>res(nama),300));
    const fail=()=>new Promise<string>((_,rej)=>setTimeout(()=>rej(new Error("C gagal")),300));
    try {
      if(side==="a") { const data=await Promise.all([ok("A"),ok("B"),fail()]); if(current===gen.current){setResult(`Hasil: [${data.join(", ")}]`);setPhase("done");} }
      else { const data=await Promise.allSettled([ok("A"),ok("B"),fail()]); if(current===gen.current){setResult(data.map((d,i)=>`${"ABC"[i]}: ${d.status}`).join(" · "));setPhase("done");} }
    } catch (e) { if(current===gen.current){setResult(`Rejected: ${e instanceof Error?e.message:"gagal"}`);setPhase("done");} }
  }
  function reset(){gen.current++;setSide("a");setPhase("idle");setResult("");}
  return <LabShell chip="Promise kombinasi" instruction="Jalankan dua promise sukses dan satu gagal. Promise.all reject seluruhnya; Promise.allSettled menunggu semua dan melaporkan status masing-masing." onReset={reset} note="Promise.all tidak otomatis membatalkan request yang sudah berjalan.">
    <ActionChooser pair={pair} side={side} onChange={next=>{gen.current++;setSide(next);setPhase("idle");setResult("");}} onClick={run}>{phase==="running"?"Menunggu…":side==="a"?"Jalankan Promise.all":"Jalankan Promise.allSettled"}</ActionChooser>
    <Stage><div className="ex-code">{[ "ok('A')", "ok('B')", "fail('C')" ].join(" · ")}</div><div className="ex-card"><span>{phase==="running"?"MENUNGGU":phase==="done"?"HASIL":"SIAP"}</span><strong>{phase==="running"?"Menunggu 3 promise selesai…":result||"—"}</strong><small>satu promise ditolak setelah 300 ms</small></div></Stage>
    <LabStatus>{side==="a" ? (phase==="running"?"Promise.all sedang menunggu ketiga promise; jika C gagal seluruh operasi akan reject.":(phase==="done"?"Promise.all: satu promise gagal membuat seluruh hasil reject; A dan B yang sukses tidak dikembalikan.":"Promise.all menunggu semua berhasil; jika satu gagal, operasi reject.")) : (phase==="running"?"Promise.allSettled sedang menunggu sampai ketiga promise selesai.":(phase==="done"?"Promise.allSettled: semua ditunggu dan hasil berisi status fulfilled untuk A/B serta rejected untuk C.":"Promise.allSettled selalu menunggu semua selesai dan mengembalikan status tiap promise."))}</LabStatus>
  </LabShell>;
}
function ReducerLab({ pair }: { pair: Pair }) {
  const [side,setSide]=useState<"a"|"b">("a"); const [count,setCount]=useState(0);
  return <LabShell chip="State React" instruction="Keduanya menaikkan angka, tetapi useState memakai setter langsung sedangkan useReducer mengirim aksi ke reducer." onReset={()=>{setSide("a");setCount(0);}} note="useReducer cocok saat banyak aksi saling terkait.">
    <ActionChooser pair={pair} side={side} onChange={next=>{setSide(next);setCount(0);}} onClick={()=>setCount(c=>c+1)}>{side==="a"?"setCount(c + 1)":"dispatch({ type: 'tambah' })"}</ActionChooser>
    <Stage><div className="ex-code">{side==="a"?"const [count, setCount] = useState(0);":"const [state, dispatch] = useReducer(reducer, { count: 0 });"}</div><div className="ex-card"><span>count</span><strong>{count}</strong><small>{side==="a"?"diperbarui lewat setter":"diperbarui lewat aksi reducer"}</small></div></Stage>
    <LabStatus>{side==="a" ? `useState: setter dipanggil langsung; count sekarang ${count}.` : `useReducer: aksi 'tambah' dikirim ke reducer; state.count sekarang ${count}.`}</LabStatus>
  </LabShell>;
}
function RefStateLab({ pair }: { pair: Pair }) {
  const [side,setSide]=useState<"a"|"b">("a"); const [shownRef,setShownRef]=useState(0); const [hiddenRef,setHiddenRef]=useState(0); const [stateVal,setStateVal]=useState(0);
  function act(){ if(side==="a") setHiddenRef(v=>v+1); else setStateVal(v=>v+1); }
  function reset(){setSide("a");setShownRef(0);setHiddenRef(0);setStateVal(0);}
  return <LabShell chip="React ref vs state" instruction="useRef mengubah nilai tanpa memicu render; useState langsung merender ulang. Pada ref, klik Render paksa untuk melihat nilai terbaru." onReset={reset} note="Jangan memakai ref untuk data yang harus tampil di UI.">
    <SideChooser pair={pair} side={side} onChange={next=>{setSide(next);setShownRef(hiddenRef);}}>
      <button type="button" className="primary-button" data-demo-action onClick={act}>{side==="a"?"Naikkan ref.current":"Naikkan state"}</button>
      {side==="a" && <button type="button" className="secondary-button" onClick={()=>setShownRef(hiddenRef)}>Render paksa</button>}
    </SideChooser>
    <Stage><div className="ex-card"><span>Nilai tampil di layar</span><strong>{side==="a"?shownRef:stateVal}</strong><small>{side==="a" ? (hiddenRef!==shownRef?`ref.current sudah ${hiddenRef}, menunggu render berikutnya`:"ref.current sama dengan tampilan") : "state memicu render setiap perubahan"}</small></div></Stage>
    <LabStatus>{side==="a" ? (hiddenRef!==shownRef?`useRef: ref.current sudah berubah menjadi ${hiddenRef}, tetapi tampilan belum berubah sampai render ulang.`:"useRef: nilai referensi disimpan antar-render tanpa memicu render ulang.") : `useState: Nilai langsung berubah menjadi ${stateVal} dan komponen dirender ulang.`}</LabStatus>
  </LabShell>;
}
function PropsStateLab({ pair }: { pair: Pair }) {
  const [side,setSide]=useState<"a"|"b">("a"); const [prop,setProp]=useState("Fade In"); const [local,setLocal]=useState(0);
  return <LabShell chip="Data komponen" instruction="Props datang dari induk dan read-only; state adalah data internal anak yang berubah lewat interaksi sendiri." onReset={()=>{setSide("a");setProp("Fade In");setLocal(0);}} note="Untuk mengubah props, induk harus mengirim nilai baru.">
    <ActionChooser pair={pair} side={side} onChange={next=>{setSide(next);setProp("Fade In");setLocal(0);}} onClick={()=>side==="a"?setProp(p=>p==="Fade In"?"Slide In":"Fade In"):setLocal(v=>v+1)}>{side==="a"?"Ganti props dari induk":"Tambah state anak"}</ActionChooser>
    <Stage><div className="ex-card"><span>KOMPONEN INDUK</span><strong>title = "{prop}"</strong><small>mengirim props ke anak</small></div><div className="ex-card"><span>KOMPONEN ANAK</span><strong>props: "{prop}" · state: {local}</strong><small>props read-only; state lokal milik anak</small></div></Stage>
    <LabStatus>{side==="a" ? `Props: induk mengganti title menjadi "${prop}"; anak menerima nilai baru dan tidak mengubahnya sendiri.` : `State: anak mengubah state lokal menjadi ${local}; props dari induk tetap "${prop}".`}</LabStatus>
  </LabShell>;
}
function AnyUnknownLab({ pair }: { pair: Pair }) {
  const [side,setSide]=useState<"a"|"b">("a"); const [ran,setRan]=useState(false);
  return <LabShell chip="TypeScript" instruction="Kirim number ke fungsi yang memanggil .toUpperCase(). any membiarkan lolos sampai error runtime; unknown memaksa type guard sebelum dipakai." onReset={()=>{setSide("a");setRan(false);}} note="Gunakan unknown untuk input eksternal lalu persempit tipenya.">
    <ActionChooser pair={pair} side={side} onChange={next=>{setSide(next);setRan(false);}} onClick={()=>setRan(true)}>Kirim number 42</ActionChooser>
    <Stage><div className="ex-code">{side==="a"?"function proses(x: any) { return x.toUpperCase(); }":"function proses(x: unknown) { if (typeof x === 'string') return x.toUpperCase(); }"}</div><div className={`ex-card ${ran?"is-error":""}`}><span>HASIL</span><strong>{!ran?"—":(side==="a"?"Runtime error: x.toUpperCase is not a function":"Ditolak sebelum runtime: 42 bukan string")}</strong></div></Stage>
    <LabStatus>{!ran?(side==="a"?"any mematikan pemeriksaan tipe pada x.":"unknown mewajibkan pemeriksaan tipe sebelum operasi."):(side==="a"?"any: kompilasi lolos, tetapi number 42 tidak punya toUpperCase sehingga error saat runtime.":"unknown: type guard typeof === 'string' gagal, jadi operasi aman tidak dijalankan.")}</LabStatus>
  </LabShell>;
}
function FlatMapLab({ pair }: { pair: Pair }) {
  const [side,setSide]=useState<"a"|"b">("a"); const [run,setRun]=useState(false);
  const out = side==="a" ? ["a","b","c","d"] : [["a","b"],["c","d"]];
  return <LabShell chip="Array bertingkat" instruction="Pecah dua kalimat menjadi kata. flatMap memetakan lalu meratakan satu level; map membiarkan hasilnya tetap bersarang." onReset={()=>{setSide("a");setRun(false);}} note="flatMap = map + flat(1).">
    <ActionChooser pair={pair} side={side} onChange={next=>{setSide(next);setRun(false);}} onClick={()=>setRun(true)}>{side==="a"?"Jalankan flatMap":"Jalankan map"}</ActionChooser>
    <Stage><div className="ex-code">['a b','c d'].{side==="a"?"flatMap":"map"}(s =&gt; s.split(' '))</div><div className="ex-card"><span>HASIL</span><code>{run?JSON.stringify(out):"—"}</code></div></Stage>
    <LabStatus>{run?(side==="a"?"flatMap: hasil dipecah lalu diratakan satu level → ['a','b','c','d'].":"map: setiap item menghasilkan array sendiri → [['a','b'],['c','d']] (tetap bersarang)."):(side==="a"?"flatMap meratakan hasil satu level.":"map mempertahankan struktur per item.")}</LabStatus>
  </LabShell>;
}
function TypeInterfaceLab({ pair }: { pair: Pair }) {
  const [side,setSide]=useState<"a"|"b">("a"); const [ran,setRan]=useState(false);
  return <LabShell chip="TypeScript" instruction="Dua deklarasi dengan nama sama. type tidak bisa digabung dan memicu error; interface mendukung declaration merging." onReset={()=>{setSide("a");setRan(false);}} note="type unggul untuk union/tuple; interface unggul untuk kontrak objek yang bisa diperluas.">
    <ActionChooser pair={pair} side={side} onChange={next=>{setSide(next);setRan(false);}} onClick={()=>setRan(true)}>Cek deklarasi ganda</ActionChooser>
    <Stage><div className="ex-code">{side==="a"?"type User = { id: string };\ntype User = { name: string };":"interface User { id: string }\ninterface User { name: string }"}</div><div className={`ex-card ${ran&&side==="a"?"is-error":""}`}><span>HASIL KOMPILASI</span><strong>{!ran?"—":(side==="a"?"Error: Duplicate identifier 'User'":"Berhasil: User = { id, name }")}</strong></div></Stage>
    <LabStatus>{!ran?(side==="a"?"type tidak mendukung deklarasi ganda.":"interface mendukung declaration merging."):(side==="a"?"type: dua alias dengan nama sama adalah error duplikat.":"interface: dua deklarasi User digabung menjadi satu kontrak berisi id dan name.")}</LabStatus>
  </LabShell>;
}
function TryCatchLab({ pair }: { pair: Pair }) {
  const [side,setSide]=useState<"a"|"b">("a"); const [crashed,setCrashed]=useState(false);
  function run(){ setCrashed(true); }
  return <LabShell chip="Penanganan error" instruction="Klik untuk melempar error. Try/catch menangani error di event handler; Error Boundary menangkap error saat render komponen dan menampilkan fallback." onReset={()=>{setSide("a");setCrashed(false);}} note="Error Boundary tidak menangkap error di event handler, timer, atau async.">
    <ActionChooser pair={pair} side={side} onChange={next=>{setSide(next);setCrashed(false);}} onClick={run}>{side==="a"?"Lempar error di event handler":"Simulasikan error render"}</ActionChooser>
    <Stage>{side==="a" ? <div className="ex-card"><span>EVENT HANDLER</span><strong>{crashed?"Error tertangkap try/catch ✓":"Klik tombol untuk melempar error"}</strong></div> : (crashed?<div className="ex-card is-error"><span>ERROR BOUNDARY</span><strong>Fallback: komponen gagal dirender</strong><small>UI lain tetap hidup</small></div>:<div className="ex-card"><span>KOMPONEN ANAK</span><strong>Render normal</strong></div>)}</Stage>
    <LabStatus>{side==="a"?(crashed?"try/catch: error di event handler tertangkap; halaman tetap berjalan normal.":"try/catch menangani error imperatif di dalam blok kode."):(crashed?"Error Boundary: error saat render ditangkap dan fallback ditampilkan, bukan layar putih.":"Error Boundary siap menangkap error yang terjadi saat render komponen anak.")}</LabStatus>
  </LabShell>;
}

/* ---------------- Network ---------------- */
export function NetworkExtraLab({ pair }: { pair: Pair }) {
  switch (pair.a) {
    case "Cookies": return <CookiesLab pair={pair}/>;
    case "JWT": return <JwtSessionLab pair={pair}/>;
    case "Symmetric Encryption": return <KeyTypeLab pair={pair}/>;
    case "CSRF": return <CsrfXssLab pair={pair}/>;
    case "GET": return <GetPostLab pair={pair}/>;
    case "TCP": return <TcpUdpLab pair={pair}/>;
    default: return <CorsCspLab pair={pair}/>;
  }
}
function CookiesLab({ pair }: { pair: Pair }) {
  const [side,setSide]=useState<"a"|"b">("a"); const [sent,setSent]=useState(false);
  return <LabShell chip="Penyimpanan browser" instruction="Kirim request ke server. Cookies ikut otomatis di header; localStorage tetap di browser dan tidak dikirim." onReset={()=>{setSide("a");setSent(false);}} note="Cookie HttpOnly tidak bisa dibaca JavaScript; localStorage bisa dibaca JS sehingga rawan XSS.">
    <ActionChooser pair={pair} side={side} onChange={next=>{setSide(next);setSent(false);}} onClick={()=>setSent(true)}>Kirim request ke /api/profile</ActionChooser>
    <Stage><div className="ex-code">{sent ? (side==="a"?"GET /api/profile\nCookie: session=abc123; theme=dark":"GET /api/profile\nCookie: (tidak ada)") : "Request belum dikirim."}</div><div className="ex-card"><span>{side==="a"?"COOKIE":"LOCALSTORAGE"}</span><strong>{side==="a"?"session=abc123":"tema = gelap"}</strong><small>{side==="a"?"ikut dikirim otomatis ke domain yang cocok":"hanya tersimpan di browser"}</small></div></Stage>
    <LabStatus>{sent?(side==="a"?"Cookies: browser otomatis menyertakan cookie sesi pada header request ke domain yang cocok.":"localStorage: nilai tema tetap di browser dan tidak muncul di header request."):(side==="a"?"Cookies disimpan browser dan ikut terkirim otomatis.":"localStorage tidak dikirim otomatis ke server.")}</LabStatus>
  </LabShell>;
}
function JwtSessionLab({ pair }: { pair: Pair }) {
  const [side,setSide]=useState<"a"|"b">("a"); const [loggedIn,setLoggedIn]=useState(false); const [revoked,setRevoked]=useState(false);
  return <LabShell chip="Autentikasi" instruction="Login lalu cabut akses. JWT stateless tetap valid sampai kedaluwarsa; session disimpan server sehingga bisa langsung dicabut." onReset={()=>{setSide("a");setLoggedIn(false);setRevoked(false);}} note="JWT bukan enkripsi; payload hanya di-encode.">
    <SideChooser pair={pair} side={side} onChange={next=>{setSide(next);setLoggedIn(false);setRevoked(false);}}>
      <button type="button" className="primary-button" data-demo-action onClick={()=>{setLoggedIn(true);setRevoked(false);}}>Login sebagai Ayu</button>
      <button type="button" className="secondary-button" disabled={!loggedIn} onClick={()=>setRevoked(true)}>Cabut akses</button>
    </SideChooser>
    <Stage>{side==="a" ? <div className={`ex-card ${loggedIn&&!revoked?"is-good":""}`}><span>JWT TOKEN</span><code>{loggedIn?"eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJheXUiLCJyb2xlIjoiZWRpdG9yIn0.tanda-tangan":"—"}</code><small>{loggedIn?(revoked?"Token masih valid sampai exp meski akses dicabut":"Berlaku sampai exp; server tidak menyimpan sesi"):"Belum login"}</small></div> : <div className={`ex-card ${loggedIn&&!revoked?"is-good":""}`}><span>SERVER SESSION STORE</span><strong>{loggedIn?(revoked?"sid=abc123 → dihapus":"sid=abc123 → Ayu (editor)"):"Tidak ada sesi"}</strong><small>Cookie hanya membawa ID sesi</small></div>}</Stage>
    <LabStatus>{!loggedIn?(side==="a"?"JWT: token bertanda tangan membawa klaim pengguna.":"Session: server menyimpan data sesi dan cookie hanya membawa ID."):revoked?(side==="a"?"JWT: pencabutan tidak otomatis membatalkan token; perlu daftar hitam atau masa berlaku pendek.":"Session: ID dihapus dari store server, sehingga akses langsung ditolak."):(side==="a"?"JWT: login menghasilkan token stateless berisi klaim; server tidak perlu menyimpan sesi.":"Session: login membuat ID sesi yang merujuk data pengguna di server.")}</LabStatus>
  </LabShell>;
}
function KeyTypeLab({ pair }: { pair: Pair }) {
  const [side,setSide]=useState<"a"|"b">("a"); const [locked,setLocked]=useState(false);
  return <LabShell chip="Kunci kriptografi" instruction="Enkripsi lalu dekripsi pesan. Simetris memakai satu kunci rahasia yang sama; asimetris memakai public key untuk enkripsi dan private key untuk dekripsi." onReset={()=>{setSide("a");setLocked(false);}} note="TLS biasanya memakai asimetris untuk bertukar kunci, lalu simetris untuk data.">
    <ActionChooser pair={pair} side={side} onChange={next=>{setSide(next);setLocked(false);}} onClick={()=>setLocked(v=>!v)}>{locked?(side==="a"?"Dekripsi dengan kunci yang sama":"Dekripsi dengan private key"):(side==="a"?"Enkripsi dengan shared key":"Enkripsi dengan public key")}</ActionChooser>
    <Stage><div className="ex-card"><span>{side==="a"?"SIMETRIS · SATU KUNCI":"ASIMETRIS · PASANGAN KUNCI"}</span><strong>{side==="a"?"Kunci rahasia: ••••••••":"Public key → 🔒 · Private key → 🔓"}</strong><small>{locked?"Terkunci: secret payload":"Terbuka: pesan asli"}</small></div><code className="ex-pill">{locked?"AES-GCM: 9f2c…a71e":"🌐 rahasia123"}</code></Stage>
    <LabStatus>{side==="a"?(locked?`Symmetric: pesan dienkripsi dengan kunci rahasia; pihak penerima membutuhkan kunci yang sama untuk dekripsi.`:"Symmetric: enkripsi dan dekripsi memakai satu kunci rahasia yang sama."):(locked?`Asymmetric: pesan dienkripsi dengan public key; hanya private key pasangannya yang dapat mendekripsi.`:"Asymmetric: enkripsi dengan public key, dekripsi dengan private key.")}</LabStatus>
  </LabShell>;
}
function CsrfXssLab({ pair }: { pair: Pair }) {
  const [side,setSide]=useState<"a"|"b">("a"); const [protectedOn,setProtectedOn]=useState(false);
  return <LabShell chip="Keamanan web" instruction="Coba serangan lalu aktifkan perlindungan. CSRF memicu request memakai cookie korban; XSS menyisipkan skrip yang dieksekusi di halaman." onReset={()=>{setSide("a");setProtectedOn(false);}} note="CSRF dicegah dengan token/SameSite; XSS dengan escaping output, sanitasi, dan CSP.">
    <ActionChooser pair={pair} side={side} onChange={next=>{setSide(next);setProtectedOn(false);}} onClick={()=>setProtectedOn(v=>!v)}>{protectedOn?"Matikan perlindungan":"Aktifkan perlindungan"}</ActionChooser>
    <Stage><div className={`ex-alert ${protectedOn?"is-good":"is-error"}`}><strong>{side==="a"?(protectedOn?"Request diblokir: token CSRF/SameSite":"Transfer berhasil: cookie korban terkirim otomatis"):(protectedOn?"Skrip di-escape dan CSP memblokir eksekusi":"Skrip berbahaya tereksekusi di browser korban")}</strong><p>{side==="a"?"Situs jahat mengirim POST ke bank memakai sesi korban.":"Input komentar berisi <script>...</script> tanpa escaping."}</p></div></Stage>
    <LabStatus>{side==="a"?(protectedOn?"CSRF: token CSRF dan SameSite mencegah situs lain memakai cookie korban.":"CSRF: browser otomatis mengirim cookie korban sehingga request dari situs jahat diterima server."):(protectedOn?"XSS: output di-escape dan CSP hanya mengizinkan skrip tepercaya sehingga skrip tidak berjalan.":"XSS: skrip yang disisipkan lewat input dijalankan di origin aplikasi dan dapat mencuri data.")}</LabStatus>
  </LabShell>;
}
function GetPostLab({ pair }: { pair: Pair }) {
  const [side,setSide]=useState<"a"|"b">("a"); const [sent,setSent]=useState(false);
  return <LabShell chip="HTTP method" instruction="Kirim pencarian parameter q='fade'. GET menaruh data di URL query; POST mengirimnya di body request." onReset={()=>{setSide("a");setSent(false);}} note="Jangan mengirim password/sensitive data lewat query GET karena tercatat di URL.">
    <ActionChooser pair={pair} side={side} onChange={next=>{setSide(next);setSent(false);}} onClick={()=>setSent(true)}>{side==="a"?"Kirim GET":"Kirim POST"}</ActionChooser>
    <Stage><div className="ex-code">{side==="a"?"GET /api/terms?q=fade HTTP/1.1\nHost: lexipair.id":"POST /api/terms HTTP/1.1\nContent-Type: application/json\n\n{ \"q\": \"fade\" }"}</div><div className="ex-card"><span>{sent?"TERKIRIM":"SIAP"}</span><strong>{side==="a"?"Parameter terlihat di URL":"Data ada di body"}</strong><small>{sent?(side==="a"?"bisa di-bookmark & tercatat di log URL":"tidak tampil di URL; tidak otomatis di-cache"):"—"}</small></div></Stage>
    <LabStatus>{sent?(side==="a"?"GET: q=fade berada di URL query; request aman diulang tetapi data tercatat di log/riwayat.":"POST: q=fade berada di body JSON; URL tetap bersih dan tidak di-cache secara default."):(side==="a"?"GET untuk mengambil data dengan parameter URL.":"POST untuk mengirim data di body.")}</LabStatus>
  </LabShell>;
}
function TcpUdpLab({ pair }: { pair: Pair }) {
  const [side,setSide]=useState<"a"|"b">("a"); const [sent,setSent]=useState(false);
  return <LabShell chip="Protokol transport" instruction="Kirim tiga paket dengan paket kedua hilang. TCP mengirim ulang paket hilang; UDP membiarkan paket itu hilang." onReset={()=>{setSide("a");setSent(false);}} note="TCP untuk data lengkap/berurutan; UDP untuk real-time yang memilih kecepatan.">
    <ActionChooser pair={pair} side={side} onChange={next=>{setSide(next);setSent(false);}} onClick={()=>setSent(true)}>Kirim paket 1, 2, 3</ActionChooser>
    <Stage><div className="ex-row">{[1,2,3].map(n=><span key={n} className="ex-pill">{n}</span>)}<span className="ex-pill is-error">2 hilang</span></div><div className="ex-card"><span>DITERIMA</span><strong>{sent?(side==="a"?"[1, 2 dikirim ulang, 3] ✓":"[1, 3] — paket 2 hilang"):"Belum ada paket dikirim"}</strong><small>{side==="a"?"TCP menjamin urutan & retransmisi":"UDP tidak menjamin kedatangan"}</small></div></Stage>
    <LabStatus>{side==="a"?(sent?"TCP: acknowledgment mendeteksi paket 2 hilang, lalu mengirim ulang sehingga data lengkap dan berurutan.":"TCP menunggu konfirmasi dan mengirim ulang paket yang hilang."):(sent?"UDP: paket 1 dan 3 tiba, paket 2 hilang tanpa pengiriman ulang; aplikasi harus menoleransi.":"UDP mengirim datagram tanpa jaminan urutan atau kedatangan.")}</LabStatus>
  </LabShell>;
}
function CorsCspLab({ pair }: { pair: Pair }) {
  const [side,setSide]=useState<"a"|"b">("a"); const [allowed,setAllowed]=useState(false);
  return <LabShell chip="Kebijakan browser" instruction="Ubah kebijakan lalu lihat hasilnya. CORS mengizinkan/memblokir request lintas origin; CSP mengizinkan/memblokir sumber skrip halaman." onReset={()=>{setSide("a");setAllowed(false);}} note="CORS butuh header di server; CSP dipasang sebagai header respons HTML.">
    <ActionChooser pair={pair} side={side} onChange={next=>{setSide(next);setAllowed(false);}} onClick={()=>setAllowed(v=>!v)}>{side==="a"?"Toggle Access-Control-Allow-Origin":"Toggle Content-Security-Policy"}</ActionChooser>
    <Stage><div className={`ex-alert ${allowed?"is-good":"is-error"}`}><strong>{side==="a"?(allowed?"Request lintas origin diizinkan ✓":"Diblokir browser ✕"):(allowed?"Skrip dari cdn.tepercaya diizinkan ✓":"Skrip inline diblokir CSP ✕")}</strong><p>{side==="a"?"app.contoh.id → api.lain.id":"index.html memuat skrip eksternal/inline"}</p></div></Stage>
    <LabStatus>{side==="a"?(allowed?"CORS diizinkan: server mengirim Access-Control-Allow-Origin yang cocok dengan origin pemanggil.":"CORS memblokir: header Access-Control-Allow-Origin tidak ada atau tidak cocok untuk app.contoh.id."):(allowed?"CSP mengizinkan: sumber skrip ada di allowlist script-src sehingga dapat dimuat.":"CSP memblokir: default-src 'self' menolak skrip dari sumber yang tidak diizinkan.")}</LabStatus>
  </LabShell>;
}

/* ---------------- Game ---------------- */
export function GameExtraLab({ pair }: { pair: Pair }) {
  switch (pair.a) {
    case "Update": return <UpdateFixedLab pair={pair}/>;
    case "Rigidbody": return <RigidbodyTransformLab pair={pair}/>;
    case "Kinematic": return <KinematicDynamicLab pair={pair}/>;
    case "Raycast": return <RaycastColliderLab pair={pair}/>;
    case "Perspective": return <PerspectiveOrthoLab pair={pair}/>;
    default: return <DeltaFrameLab pair={pair}/>;
  }
}
function UpdateFixedLab({ pair }: { pair: Pair }) {
  const [side,setSide]=useState<"a"|"b">("a"); const [fps,setFps]=useState(60); const [ran,setRan]=useState(false);
  const calls = side==="a" ? fps : 50;
  return <LabShell chip="Loop game" instruction="Atur FPS lalu jalankan 1 detik. Update dipanggil per frame (mengikuti FPS); FixedUpdate dipanggil tetap 50 kali per detik." onReset={()=>{setSide("a");setFps(60);setRan(false);}} note="Fisika dan gerakan gaya masuk FixedUpdate; input/animasi di Update.">
    <ActionChooser pair={pair} side={side} onChange={next=>{setSide(next);setRan(false);}} onClick={()=>setRan(true)}>Jalankan 1 detik</ActionChooser>
    <label className="lab-slider">FPS<input type="range" min="20" max="120" step="10" value={fps} onChange={e=>{setFps(Number(e.target.value));setRan(false);}} aria-label="FPS"/><output>{fps} FPS</output></label>
    <Stage><div className="ex-card"><span>{side==="a"?"UPDATE PER DETIK":"FIXEDUPDATE PER DETIK"}</span><strong>{calls}×</strong><small>{ran?(side==="a"?`Mengikuti ${fps} frame yang dirender.`:"Interval fisika tetap 50 Hz (0,02 dtk)."):(side==="a"?"menunggu simulasi":"menunggu simulasi")}</small></div></Stage>
    <LabStatus>{side==="a"?(ran?`Update: dalam 1 detik pada ${fps} FPS dipanggil sekitar ${fps} kali; jumlahnya berubah mengikuti frame rate.`:"Update dipanggil sekali setiap frame; hitungannya bergantung kecepatan render."):(ran?"FixedUpdate: dalam 1 detik dipanggil 50 kali pada interval fisika tetap, konsisten walau FPS berubah.":"FixedUpdate dipanggil dengan interval fisika tetap (50 kali/detik).")}</LabStatus>
  </LabShell>;
}
function RigidbodyTransformLab({ pair }: { pair: Pair }) {
  const [side,setSide]=useState<"a"|"b">("a"); const [step,setStep]=useState(0); const [y,setY]=useState(0);
  function act(){ const next=step+1; setStep(next); if(side==="a") setY(Math.min(120, y + next*4)); else setY(next%2===0?0:120); }
  function reset(){setSide("a");setStep(0);setY(0);}
  return <LabShell chip="Komponen game" instruction="Klik melangkah. Rigidbody mempercepat objek karena gravitasi; Transform memindahkan objek langsung ke posisi target tanpa simulasi." onReset={reset} note="Jangan mengubah Transform.position setiap frame untuk objek yang memakai Rigidbody non-kinematic.">
    <ActionChooser pair={pair} side={side} onChange={next=>{setSide(next);setStep(0);setY(0);}} onClick={act}>{side==="a"?"Lanjutkan simulasi fisika":"Pindahkan via Transform"}</ActionChooser>
    <Stage><div className="ex-stick"><span className="ex-ball" style={{transform:`translateY(${y}px)`}}/></div><code className="ex-pill">posisi Y: {y}px · langkah {step}</code></Stage>
    <LabStatus>{step===0?(side==="a"?"Rigidbody mulai dari keadaan diam; gravitasi akan menariknya.":"Transform belum dipindahkan."):(side==="a"?`Rigidbody: langkah ${step}, posisi turun menjadi ${y}px karena kecepatan bertambah oleh gaya gravitasi.`:`Transform: posisi langsung diubah ke ${y}px tanpa gaya atau tumbukan.`)}</LabStatus>
  </LabShell>;
}
function KinematicDynamicLab({ pair }: { pair: Pair }) {
  const [side,setSide]=useState<"a"|"b">("a"); const [step,setStep]=useState(0); const y = side==="a" ? step*10 : step*step*3;
  return <LabShell chip="Jenis Rigidbody" instruction="Lanjutkan satu langkah. Kinematic bergerak dengan kecepatan tetap sesuai script; Dynamic makin cepat karena gaya gravitasi." onReset={()=>{setSide("a");setStep(0);}} note="Kinematic tidak merespons gaya tetapi tetap bisa bertabrakan dengan objek fisika lain.">
    <ActionChooser pair={pair} side={side} onChange={next=>{setSide(next);setStep(0);}} onClick={()=>setStep(s=>s+1)}>Lanjutkan 1 langkah</ActionChooser>
    <Stage><div className="ex-stick"><span className="ex-ball" style={{transform:`translateY(${Math.min(y,110)}px)`}}/></div><code className="ex-pill">y = {y}px · langkah {step}</code></Stage>
    <LabStatus>{side==="a"?`Kinematic: kecepatan tetap 10px per langkah; y=${y}px. Gerak diatur script, bukan gaya.`:`Dynamic: gravitasi membuat y bertambah makin cepat (y=${y}px); kecepatan berubah tiap langkah.`}</LabStatus>
  </LabShell>;
}
function RaycastColliderLab({ pair }: { pair: Pair }) {
  const [side,setSide]=useState<"a"|"b">("a"); const [pos,setPos]=useState(40); const [fired,setFired]=useState(false);
  const hit = side==="a" ? pos<=80 : pos<=18;
  return <LabShell chip="Deteksi game" instruction="Geser posisi target lalu cek. Raycast mendeteksi target sepanjang garis jangkauan tanpa harus bersentuhan; Collider baru terdeteksi saat volume keduanya benar-benar beririsan." onReset={()=>{setSide("a");setPos(40);setFired(false);}} note="Gunakan Raycast untuk tembakan/pandangan; Collider/Trigger untuk sentuhan fisik atau area.">
    <ActionChooser pair={pair} side={side} onChange={next=>{setSide(next);setPos(40);setFired(false);}} onClick={()=>setFired(true)}>{side==="a"?"Tembak raycast":"Cek tabrakan collider"}</ActionChooser>
    <label className="lab-slider">Posisi target<input type="range" min="10" max="100" step="5" value={pos} onChange={e=>{setPos(Number(e.target.value));setFired(false);}} aria-label="Posisi target"/><output>{pos}px</output></label>
    <Stage><div className="ex-stick ex-ray"><span className="ex-shooter"/><span className="ex-ray-line"/><span className="ex-target-dot" style={{left:`${pos}%`}}/></div></Stage>
    <LabStatus>{!fired?(side==="a"?"Raycast menembakkan garis lurus ke depan.":"Collider menunggu pengecekan tumpang tindih volume."):(side==="a"?(hit?`Raycast mengenai target di jarak ${Math.round(pos/10)} m, walau belum bersentuhan fisik.`:"Raycast tidak menemukan target dalam jangkauan."):(hit?`Collider: objek bersentuhan (posisi ${pos}px) sehingga tumbukan terdeteksi.`:`Collider: target di ${pos}px belum bersentuhan; tidak ada tabrakan.`))}</LabStatus>
  </LabShell>;
}
function PerspectiveOrthoLab({ pair }: { pair: Pair }) {
  const [side,setSide]=useState<"a"|"b">("a"); const [dist,setDist]=useState(4);
  const scale = side==="a" ? 3/dist : 1;
  return <LabShell chip="Proyeksi kamera" instruction="Ubah jarak objek. Kamera perspective mengecilkan objek yang jauh; orthographic mempertahankan ukuran yang sama di semua jarak." onReset={()=>{setSide("a");setDist(4);}} note="Orthographic sering dipakai untuk 2D, isometric, dan game strategi.">
    <ActionChooser pair={pair} side={side} onChange={next=>{setSide(next);setDist(4);}} onClick={()=>setDist(d=>d===4?8:4)}>{dist===4?"Jauhkan objek → 8 m":"Dekatkan objek → 4 m"}</ActionChooser>
    <Stage><div className="ex-stick ex-zoom"><span className="ex-cube" style={{transform:`scale(${scale})`}}>KUBUS</span></div><code className="ex-pill">jarak {dist} m · skala {scale.toFixed(2)}×</code></Stage>
    <LabStatus>{side==="a"?`Perspective: pada jarak ${dist}m skala objek menjadi ${scale.toFixed(2)}×; objek jauh tampak lebih kecil.`:`Orthographic: skala objek tetap ${scale.toFixed(2)}× di jarak ${dist}m karena proyeksi paralel.`}</LabStatus>
  </LabShell>;
}
function DeltaFrameLab({ pair }: { pair: Pair }) {
  const [side,setSide]=useState<"a"|"b">("a"); const [fps,setFps]=useState(30); const [ran,setRan]=useState(false);
  const dist = side==="a" ? 120 : fps*2;
  return <LabShell chip="Waktu game" instruction="Atur FPS lalu jalankan 1 detik. Delta Time mengalikan kecepatan dengan waktu per frame sehingga jarak konsisten; tanpa delta time, jarak ikut berubah sesuai FPS." onReset={()=>{setSide("a");setFps(30);setRan(false);}} note="Kecepatan 120 px/s; perpindahan tetap 2px per frame untuk contoh tanpa deltaTime.">
    <ActionChooser pair={pair} side={side} onChange={next=>{setSide(next);setFps(30);setRan(false);}} onClick={()=>setRan(true)}>Jalankan 1 detik</ActionChooser>
    <label className="lab-slider">Frame Rate<input type="range" min="20" max="60" step="10" value={fps} onChange={e=>{setFps(Number(e.target.value));setRan(false);}} aria-label="Frame Rate"/><output>{fps} FPS</output></label>
    <Stage><div className="ex-track"><span className="ex-dot" style={{left:`${Math.min(100,dist/2.4)}%`}}/></div><code className="ex-pill">perpindahan: {dist}px</code></Stage>
    <LabStatus>{side==="a"?(ran?`Delta Time: pada ${fps} FPS, deltaTime = 1/${fps} dtk; 120 px/s × 1 dtk = 120px konsisten di FPS berapa pun.`:"Delta Time melipatgandakan kecepatan dengan waktu tempuh tiap frame."):(ran?`Frame Rate: tanpa deltaTime, ${fps} FPS × 2px = ${dist}px; pada FPS lain jarak berubah padahal waktunya tetap 1 detik.`:"Frame Rate menentukan jumlah frame per detik, bukan jarak tempuh.")}</LabStatus>
  </LabShell>;
}

/* ---------------- Patterns & Data ---------------- */
export function PatternExtraLab({ pair }: { pair: Pair }) {
  switch (pair.a) {
    case "Composition": return <CompositionLab pair={pair}/>;
    case "Eager": return <EagerLazyLab pair={pair}/>;
    case "Idempotent": return <IdempotentLab pair={pair}/>;
    case "SQL": return <SqlNoSqlLab pair={pair}/>;
    case "INNER JOIN": return <JoinLab pair={pair}/>;
    case "Primary Key": return <KeyLab pair={pair}/>;
    default: return <NormalizationLab pair={pair}/>;
  }
}
function CompositionLab({ pair }: { pair: Pair }) {
  const [side,setSide]=useState<"a"|"b">("a"); const [fly,setFly]=useState(false);
  return <LabShell chip="Desain OOP" instruction="Tambahkan kemampuan terbang. Composition menempelkan kemampuan dari mixin; Inheritance harus membuat subclass baru untuk menambah kemampuan." onReset={()=>{setSide("a");setFly(false);}} note="Composition fleksibel untuk kombinasi kemampuan; inheritance cocok untuk relasi is-a yang stabil.">
    <ActionChooser pair={pair} side={side} onChange={next=>{setSide(next);setFly(false);}} onClick={()=>setFly(v=>!v)}>{fly?"Hapus kemampuan terbang":"Tambah kemampuan terbang"}</ActionChooser>
    <Stage><div className="ex-card"><span>{side==="a"?"COMPOSITION":"INHERITANCE"}</span><strong>{side==="a"?"Bebek = bisaMakan + bisaBerenang":(fly?"class BebekTerbang extends Bebek":"class Bebek extends Hewan")}</strong><small>Kemampuan: Makan, Berenang{fly?", Terbang":""}</small></div></Stage>
    <LabStatus>{side==="a"?(fly?"Composition: kemampuan terbang ditempel dari mixin; tidak perlu membuat class baru.":"Composition menyusun bebek dari kemampuan kecil yang bisa digabung bebas."):(fly?"Inheritance: untuk menambah terbang harus membuat subclass baru BebekTerbang extends Bebek.":"Inheritance: Bebek mewarisi kemampuan dari class Hewan.")}</LabStatus>
  </LabShell>;
}
function EagerLazyLab({ pair }: { pair: Pair }) {
  const [side,setSide]=useState<"a"|"b">("a"); const [asked,setAsked]=useState(false);
  return <LabShell chip="Strategi pemuatan" instruction="Minta nilai. Eager sudah menghitung/memuat sejak objek dibuat; lazy baru menghitung saat nilainya diminta." onReset={()=>{setSide("a");setAsked(false);}} note="Lazy cocok untuk komponen/gambar berat atau data yang mungkin tidak dipakai.">
    <ActionChooser pair={pair} side={side} onChange={next=>{setSide(next);setAsked(false);}} onClick={()=>setAsked(true)}>Minta nilai</ActionChooser>
    <Stage><div className="ex-card"><span>{side==="a"?"EAGER":"LAZY"}</span><strong>{side==="a"?(asked?"Nilai 42 (dihitung 1× saat awal)":"Nilai 42 sudah siap sejak dibuat"):(asked?"Nilai 42 (baru dihitung saat diminta)":"Belum dihitung")}</strong><small>perhitungan berat = 1×</small></div></Stage>
    <LabStatus>{side==="a"?(asked?"Eager: nilai 42 sudah dihitung saat objek dibuat, jadi permintaan langsung mengembalikan nilai tanpa kerja tambahan.":"Eager: perhitungan dijalankan segera saat inisialisasi, walau nilainya belum diminta."):(asked?"Lazy: perhitungan baru dijalankan saat diminta pertama kali, lalu hasilnya disimpan.":"Lazy: belum ada perhitungan sampai nilai diminta.")}</LabStatus>
  </LabShell>;
}
function IdempotentLab({ pair }: { pair: Pair }) {
  const [side,setSide]=useState<"a"|"b">("a"); const [calls,setCalls]=useState(0); const [count,setCount]=useState(0);
  function act(){ setCalls(c=>c+1); if(side==="b") setCount(c=>c+1); }
  return <LabShell chip="Operasi berulang" instruction="Jalankan operasi berulang kali. Idempotent menetapkan status selesai dan hasilnya tetap sama; non-idempotent menambah nilai setiap panggilan." onReset={()=>{setSide("a");setCalls(0);setCount(0);}} note="Retry otomatis pada operasi non-idempoten dapat menggandakan efek.">
    <ActionChooser pair={pair} side={side} onChange={next=>{setSide(next);setCalls(0);setCount(0);}} onClick={act}>Jalankan operasi ({calls + 1}×)</ActionChooser>
    <Stage><div className="ex-card"><span>{side==="a"?"status = 'selesai'":"count = count + 1"}</span><strong>{side==="a"?"status: selesai":"count: " + count}</strong><small>dipanggil {calls}× · hasil akhir {side==="a"?"tetap selesai":count}</small></div></Stage>
    <LabStatus>{side==="a"?`Idempotent: dipanggil ${calls}×, keadaan akhir tetap "selesai". Operasi aman diulang.`:`Non-idempotent: dipanggil ${calls}×, nilai berubah setiap kali → count = ${count}.`}</LabStatus>
  </LabShell>;
}
function SqlNoSqlLab({ pair }: { pair: Pair }) {
  const [side,setSide]=useState<"a"|"b">("a"); const [extra,setExtra]=useState(false);
  return <LabShell chip="Model database" instruction="Tambahkan record dengan field baru. Tabel SQL punya kolom tetap sehingga field asing ditolak; dokumen NoSQL fleksibel dan boleh punya field berbeda." onReset={()=>{setSide("a");setExtra(false);}} note="SQL unggul untuk relasi dan transaksi; NoSQL untuk fleksibilitas skema.">
    <ActionChooser pair={pair} side={side} onChange={next=>{setSide(next);setExtra(false);}} onClick={()=>setExtra(v=>!v)}>{extra?"Kembalikan ke skema awal":"Tambah field 'versi' pada record"}</ActionChooser>
    <Stage>{side==="a"?<div className="ex-table"><div className="ex-tr"><b>id</b><b>name</b><b>category</b></div><div className="ex-tr"><span>1</span><span>Fade In</span><span>Motion</span></div>{extra&&<div className="ex-alert is-error">Kolom 'versi' tidak ada → ALTER TABLE / ditolak</div>}</div>:<div className="ex-card"><span>DOKUMEN 1</span><code>{'{ "id": 1, "name": "Fade In", "category": "Motion"'}{extra?', "versi": 2':''}{' }'}</code><small>{extra?"field baru diterima tanpa migrasi":"dokumen fleksibel"}</small></div>}</Stage>
    <LabStatus>{side==="a"?(extra?"SQL: skema tabel menolak kolom 'versi' yang belum didefinisikan; perlu migrasi ALTER TABLE.":"SQL: data disimpan dalam kolom tetap (id, name, category)."):(extra?"NoSQL: dokumen kedua bisa langsung memiliki field 'versi' tanpa mengubah dokumen lain.":"NoSQL: setiap dokumen berbentuk JSON dan dapat memiliki field berbeda.")}</LabStatus>
  </LabShell>;
}
function JoinLab({ pair }: { pair: Pair }) {
  const [side,setSide]=useState<"a"|"b">("a"); const [run,setRun]=useState(false);
  return <LabShell chip="SQL JOIN" instruction="Jalankan JOIN antara users dan orders. INNER JOIN hanya menampilkan user yang punya order; LEFT JOIN mempertahankan semua user termasuk yang belum order." onReset={()=>{setSide("a");setRun(false);}} note="Di LEFT JOIN, kolom tabel kanan yang kosong menjadi NULL.">
    <ActionChooser pair={pair} side={side} onChange={next=>{setSide(next);setRun(false);}} onClick={()=>setRun(true)}>Jalankan {side==="a"?"INNER JOIN":"LEFT JOIN"}</ActionChooser>
    <Stage><div className="ex-code">{side==="a"?"SELECT * FROM users INNER JOIN orders ON users.id = orders.user_id;":"SELECT * FROM users LEFT JOIN orders ON users.id = orders.user_id;"}</div>{run&&<div className="ex-table"><div className="ex-tr"><b>user</b><b>order</b></div><div className="ex-tr"><span>Ayu</span><span>#1</span></div>{side==="b"&&<div className="ex-tr"><span>Bima</span><span>NULL</span></div>}<div className="ex-tr"><span>Citra</span><span>#2</span></div></div>}</Stage>
    <LabStatus>{!run?(side==="a"?"INNER JOIN hanya mengambil pasangan yang cocok di kedua tabel.":"LEFT JOIN mengambil semua baris tabel kiri dan mencocokkan yang ada."):(side==="a"?"INNER JOIN: hasil 2 baris (Ayu dan Citra); Bima tidak punya order sehingga tidak muncul.":"LEFT JOIN: hasil 3 baris; Bima tetap muncul dengan kolom order NULL.")}</LabStatus>
  </LabShell>;
}
function KeyLab({ pair }: { pair: Pair }) {
  const [side,setSide]=useState<"a"|"b">("a"); const [extraOrder,setExtraOrder]=useState(false);
  return <LabShell chip="Constraint database" instruction="Primary Key harus unik untuk setiap baris; Foreign Key boleh berulang dan hanya merujuk baris yang ada. Coba tambah order untuk user yang sama." onReset={()=>{setSide("a");setExtraOrder(false);}} note="Primary key = unik + not null; foreign key menjaga integritas referensi.">
    <ActionChooser pair={pair} side={side} onChange={next=>{setSide(next);setExtraOrder(false);}} onClick={()=>setExtraOrder(v=>!v)}>{side==="a"?"Coba duplikat users.id":"Tambah order dengan user_id sama"}</ActionChooser>
    <Stage>{side==="a"?<div className="ex-table"><div className="ex-tr"><b>users.id (PK)</b><b>name</b></div><div className="ex-tr"><span>1</span><span>Ayu</span></div>{extraOrder&&<div className="ex-alert is-error">id=1 duplikat → ditolak PRIMARY KEY</div>}</div>:<div className="ex-table"><div className="ex-tr"><b>orders.id</b><b>user_id (FK)</b></div><div className="ex-tr"><span>1</span><span>1</span></div><div className="ex-tr"><span>2</span><span>1</span></div>{extraOrder&&<div className="ex-tr"><span>3</span><span>1</span></div>}</div>}</Stage>
    <LabStatus>{side==="a"?(extraOrder?"Primary Key: users.id harus unik; mencoba id=1 lagi ditolak constraint primary key.":"Primary Key mengidentifikasi setiap baris users secara unik dan tidak boleh null."):(extraOrder?"Foreign Key: order baru boleh memakai user_id=1 lagi; foreign key tidak harus unik dan banyak order merujuk satu user.":"Foreign Key di orders.user_id merujuk users.id; nilainya boleh berulang.")}</LabStatus>
  </LabShell>;
}
function NormalizationLab({ pair }: { pair: Pair }) {
  const [side,setSide]=useState<"a"|"b">("a"); const [renamed,setRenamed]=useState(false);
  const name = renamed ? "Ayu Lestari" : "Ayu";
  return <LabShell chip="Desain tabel" instruction="Ubah nama pelanggan. Normalisasi menyimpan nama sekali ditabel users; denormalisasi menyalinnya di setiap order sehingga update harus menyentuh semua baris." onReset={()=>{setSide("a");setRenamed(false);}} note="Denormalisasi bisa mempercepat baca tetapi menambah risiko inkonsistensi.">
    <ActionChooser pair={pair} side={side} onChange={next=>{setSide(next);setRenamed(false);}} onClick={()=>setRenamed(v=>!v)}>Ubah nama pelanggan</ActionChooser>
    <Stage>{side==="a"?<div className="ex-row"><div className="ex-card"><span>TABEL USERS</span><strong>{name}</strong><small>1 baris diubah</small></div><div className="ex-card"><span>TABEL ORDERS</span><strong>#1 · #2 · #3</strong><small>hanya menyimpan user_id</small></div></div>:<div className="ex-card"><span>TABEL ORDERS (DENORMALIZED)</span><strong>{name} · {name} · {name}</strong><small>nama disalin di 3 baris; ubah 3 baris</small></div>}</Stage>
    <LabStatus>{side==="a"?(renamed?"Normalization: nama pelanggan diubah di 1 baris tabel users; semua order tetap konsisten lewat user_id.":"Normalization: nama pelanggan disimpan sekali di tabel users terpisah; orders hanya menyimpan user_id."):(renamed?"Denormalization: nama disalin di 3 baris orders; perubahan harus mengupdate ketiga baris dan berisiko inkonsisten.":"Denormalization: nama pelanggan disimpan berulang di setiap order demi kecepatan baca.")}</LabStatus>
  </LabShell>;
}

/* ---------------- Components ---------------- */
export function ComponentsExtraLab({ pair }: { pair: Pair }) {
  switch (pair.a) {
    case "Radio": return <RadioSegmentedLab pair={pair}/>;
    default: return <DialogAlertLab pair={pair}/>;
  }
}
function RadioSegmentedLab({ pair }: { pair: Pair }) {
  const [side,setSide]=useState<"a"|"b">("a"); const [selected,setSelected]=useState(0); const options=["UI","UX","Motion"];
  return <LabShell chip="Pilihan tunggal" instruction="Radio cocok untuk form dengan pilihan tunggal berkabel; Segmented Control cocok untuk switch mode cepat. Pilih opsi kedua." onReset={()=>{setSide("a");setSelected(0);}} note="Keduanya memilih satu nilai, berbeda dalam tampilan dan konteks penggunaan.">
    <ActionChooser pair={pair} side={side} onChange={next=>{setSide(next);setSelected(0);}} onClick={()=>setSelected(1)}>Pilih opsi kedua ({options[1]})</ActionChooser>
    <Stage>{side==="a"?<fieldset className="ex-fieldset"><legend>Disiplin</legend>{options.map((opt,i)=><label key={opt}><input type="radio" name="ex-radio" checked={selected===i} onChange={()=>setSelected(i)}/>{opt}</label>)}</fieldset>:<div className="ex-segmented" role="group" aria-label="Mode tampilan">{options.map((opt,i)=><button key={opt} type="button" aria-pressed={selected===i} className={selected===i?"is-active":""} onClick={()=>setSelected(i)}>{opt}</button>)}</div>}</Stage>
    <LabStatus>{side==="a"?`Radio: satu grup name, opsi terpilih: ${options[selected]}; semua opsi terlihat sebagai label form.`:`Segmented Control: tombol rapat dengan aria-pressed; mode terpilih: ${options[selected]}.`}</LabStatus>
  </LabShell>;
}
function DialogAlertLab({ pair }: { pair: Pair }) {
  const [side,setSide]=useState<"a"|"b">("a"); const [open,setOpen]=useState(false); const [decision,setDecision]=useState("");
  return <LabShell chip="Overlay dialog" instruction="Buka dialog. Dialog umum bisa ditutup tanpa keputusan; Alert Dialog untuk aksi berbahaya menuntut pilihan eksplisit Batal atau Hapus." onReset={()=>{setSide("a");setOpen(false);setDecision("");}} note="Gunakan role dialog untuk dialog umum, alertdialog untuk konfirmasi penting.">
    <ActionChooser pair={pair} side={side} onChange={next=>{setSide(next);setOpen(false);setDecision("");}} onClick={()=>setOpen(true)}>{side==="a"?"Buka detail dialog":"Buka konfirmasi hapus"}</ActionChooser>
    <Stage><div className="ex-dialog-scene"><div className="ex-card"><strong>Halaman profil</strong><p>Konten latar</p></div>{open&&<div className="ex-overlay">{side==="a"?<div className="ex-modal" role="dialog" aria-label="Detail item"><strong>Detail Item</strong><p>Informasi umum yang bisa ditutup kapan saja.</p><button type="button" className="secondary-button compact" onClick={()=>{setOpen(false);setDecision("ditutup");}}>Tutup</button></div>:<div className="ex-modal" role="alertdialog" aria-label="Konfirmasi hapus"><strong>Hapus item ini?</strong><p>Tindakan ini tidak dapat dibatalkan.</p><div className="ex-row"><button type="button" className="secondary-button compact" onClick={()=>{setOpen(false);setDecision("Batal");}}>Batal</button><button type="button" className="primary-button compact" onClick={()=>{setOpen(false);setDecision("Hapus");}}>Hapus</button></div></div>}</div>}</div></Stage>
    <LabStatus>{decision ? `${side==="a"?"Dialog":"Alert Dialog"}: keputusan terakhir "${decision}".` : open ? (side==="a"?"Dialog sedang terbuka; pengguna dapat menutup tanpa keputusan khusus.":"Alert Dialog terbuka: pengguna harus memilih eksplisit Batal atau Hapus.") : (side==="a"?"Dialog: konten informatif dengan tombol Tutup; pengguna bebas menutup.":"Alert Dialog: konfirmasi destruktif dengan dua pilihan eksplisit Batal/Hapus.")}</LabStatus>
  </LabShell>;
}
