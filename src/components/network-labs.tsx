"use client";

import { useEffect, useRef, useState } from "react";
import type { Pair } from "@/lib/data";
import { LabShell, LabStatus, SideChooser } from "./lab-ui";

export function TransferLab({ pair }: { pair: Pair }) {
  const [side, setSide] = useState<"a" | "b">("a");
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<"idle" | "transferring" | "done">("idle");
  const interval = useRef<ReturnType<typeof setInterval> | null>(null);

  function clearIntervalRef() {
    if (interval.current) clearInterval(interval.current);
    interval.current = null;
  }
  useEffect(() => clearIntervalRef, []);
  function reset() {
    clearIntervalRef();
    setSide("a");
    setProgress(0);
    setPhase("idle");
  }
  function choose(next: "a" | "b") {
    clearIntervalRef();
    setSide(next);
    setProgress(0);
    setPhase("idle");
  }
  function start() {
    clearIntervalRef();
    setProgress(0);
    setPhase("transferring");
    let current = 0;
    interval.current = setInterval(() => {
      current = Math.min(100, current + 10);
      setProgress(current);
      if (current >= 100) {
        clearIntervalRef();
        setPhase("done");
      }
    }, 130);
  }
  function manual(value: number) {
    clearIntervalRef();
    setProgress(value);
    setPhase(value >= 100 ? "done" : "idle");
  }

  return (
    <LabShell
      chip="Simulasi transfer"
      instruction="Pilih Upload atau Download, lalu klik Mulai transfer atau geser progres manual. Upload mengirim file dari perangkat ke server; Download memindahkan file dari server ke perangkat."
      onReset={reset}
      note="Progres ini simulasi lokal, bukan transfer file nyata. Arah dan status selesai mengikuti pilihanmu."
    >
      <SideChooser pair={pair} side={side} onChange={choose}>
        <button type="button" className="primary-button" onClick={start} disabled={phase === "transferring"}>{side === "a" ? "Mulai upload" : "Mulai download"}</button>
      </SideChooser>
      <div className="lab-stage transfer-stage">
        <div className="transfer-endpoints">
          <div className={`transfer-endpoint ${side === "a" ? "is-source" : "is-destination"}`}><span>{side === "a" ? "PERANGKAT KAMU" : "PERANGKAT TUJUAN"}</span><strong>{side === "a" ? "📄 panduan.pdf" : "📥 Terima file"}</strong></div>
          <div className="transfer-direction" aria-hidden="true">{side === "a" ? "→" : "←"}</div>
          <div className={`transfer-endpoint ${side === "a" ? "is-destination" : "is-source"}`}><span>SERVER</span><strong>{side === "a" ? "📥 Simpan file" : "📄 panduan.pdf"}</strong></div>
        </div>
        <div className="transfer-track"><div className="transfer-packet" style={{ left: `${progress}%` }}>{progress}%</div></div>
        <div className="transfer-bar"><div style={{ width: `${progress}%` }}/></div>
      </div>
      <label className="lab-slider">Progres transfer
        <input type="range" min="0" max="100" step="5" value={progress} onChange={e => manual(Number(e.target.value))} aria-label="Progres transfer"/>
        <output>{progress}%</output>
      </label>
      <LabStatus tone={phase === "done" ? "good" : "neutral"}>
        {phase === "done"
          ? side === "a" ? "Upload selesai: panduan.pdf terkirim dari perangkat dan tersimpan di server." : "Download selesai: panduan.pdf diterima dari server ke perangkat."
          : side === "a"
            ? `Upload: mengirim data dari perangkat → server (${progress}%).`
            : `Download: mengambil data dari server → perangkat (${progress}%).`}
      </LabStatus>
    </LabShell>
  );
}

export function HttpLab({ pair }: { pair: Pair }) {
  const [side, setSide] = useState<"a" | "b">("a");
  const [sent, setSent] = useState(false);

  function choose(next: "a" | "b") {
    setSide(next);
    setSent(false);
  }
  function reset() {
    setSide("a");
    setSent(false);
  }
  function send() { setSent(true); }

  const request = "GET /api/terms HTTP/1.1\nHost: lexipair.local\nAccept: application/json";
  const response = "HTTP/1.1 200 OK\nContent-Type: application/json\n\n[\n  { \"name\": \"Fade In\" },\n  { \"name\": \"FIFO\" }\n]";

  return (
    <LabShell
      chip="Pesan HTTP"
      instruction="Pilih Request atau Response lalu klik tombolnya. Request adalah pesan permintaan dari browser ke server; Response adalah jawaban server berisi status dan isi."
      onReset={reset}
      note="Simulasi pesan HTTP. Pada request nyata, browser dan server juga menukar header lain seperti Host, Accept, dan Content-Type."
    >
      <SideChooser pair={pair} side={side} onChange={choose}>
        <button type="button" className="primary-button" onClick={send}>{side === "a" ? "Kirim request" : "Tampilkan response"}</button>
      </SideChooser>
      <div className="lab-stage http-stage">
        <div className="http-flow">
          <div className={`http-node ${side === "a" ? "is-active" : ""}`}><span>BROWSER · CLIENT</span><strong>{side === "a" ? (sent ? "Request terkirim" : "Siap meminta") : "Menerima jawaban"}</strong></div>
          <div className="http-arrow" aria-hidden="true">{side === "a" ? "→" : "←"}</div>
          <div className={`http-node ${side === "b" ? "is-active" : ""}`}><span>SERVER</span><strong>{side === "a" ? "Menunggu request" : sent ? "Response terkirim" : "Siap menjawab"}</strong></div>
        </div>
        <pre className="http-code">{sent ? <code>{side === "a" ? request : response}</code> : <code>{side === "a" ? "Klik Kirim request untuk melihat pesan permintaan." : "Klik Tampilkan response untuk melihat jawaban server."}</code>}</pre>
      </div>
      <LabStatus>
        {side === "a"
          ? sent ? "Request: client meminta GET /api/terms. Permintaan belum berisi data; server nantilah yang menjawab." : "Request: belum dibuat. Klik Kirim request untuk melihat baris permintaannya."
          : sent ? "Response: server menjawab 200 OK dengan header Content-Type dan body JSON berisi istilah." : "Response: belum ditampilkan. Klik Tampilkan response untuk melihat status 200 OK."}
      </LabStatus>
    </LabShell>
  );
}

export function AuthLab({ pair }: { pair: Pair }) {
  const [side, setSide] = useState<"a" | "b">("a");
  const [tokenValid, setTokenValid] = useState(true);
  const [role, setRole] = useState<"reader" | "editor">("reader");
  const [authResult, setAuthResult] = useState("");
  const [authzResult, setAuthzResult] = useState("");

  function choose(next: "a" | "b") {
    setSide(next);
    setAuthResult("");
    setAuthzResult("");
  }
  function reset() {
    setSide("a");
    setTokenValid(true);
    setRole("reader");
    setAuthResult("");
    setAuthzResult("");
  }
  function checkAuth() {
    setAuthResult(tokenValid ? "Berhasil: identitas Ayu terverifikasi." : "Gagal: token tidak valid; identitas belum terverifikasi.");
  }
  function checkAuthz() {
    if (!tokenValid) setAuthzResult("Ditolak: identitas belum terverifikasi.");
    else if (role !== "editor") setAuthzResult("Ditolak: role reader tidak boleh menerbitkan artikel.");
    else setAuthzResult("Diizinkan: role editor boleh menerbitkan artikel.");
  }

  return (
    <LabShell
      chip="Kontrol akses"
      instruction="Atur token dan role, lalu pilih sisi. Authentication memverifikasi siapa kamu (token); Authorization memeriksa apakah kamu boleh melakukan aksi (role)."
      onReset={reset}
      note="Contoh: Ayu bisa terautentikasi sebagai reader, tetapi tetap tidak boleh menerbitkan artikel karena otorisasi membutuhkan role editor."
    >
      <SideChooser pair={pair} side={side} onChange={choose}>
        <button type="button" className="primary-button" onClick={side === "a" ? checkAuth : checkAuthz}>{side === "a" ? "Verifikasi identitas" : "Periksa izin publikasi"}</button>
      </SideChooser>
      <div className="auth-controls">
        <label className="auth-check"><input type="checkbox" checked={tokenValid} aria-label="Token valid" onChange={e => { setTokenValid(e.target.checked); setAuthResult(""); setAuthzResult(""); }}/> Token valid</label>
        <label>Role pengguna
          <select value={role} aria-label="Role pengguna" onChange={e => { setRole(e.target.value as "reader" | "editor"); setAuthResult(""); setAuthzResult(""); }}>
            <option value="reader">reader</option><option value="editor">editor</option>
          </select>
        </label>
      </div>
      <div className="lab-stage auth-stage">
        <div className={`auth-card ${side === "a" ? "is-active" : ""}`}>
          <span className="cs-label">AUTHENTICATION</span>
          <strong>Pengguna: Ayu</strong>
          <p>Token: {tokenValid ? "valid ✓" : "tidak valid ✗"}</p>
          <output>{authResult || "Identitas belum diverifikasi."}</output>
        </div>
        <div className={`auth-card ${side === "b" ? "is-active" : ""}`}>
          <span className="cs-label">AUTHORIZATION</span>
          <strong>Aksi: publish artikel</strong>
          <p>Role: {role} · butuh editor</p>
          <output>{authzResult || "Izin belum diperiksa."}</output>
        </div>
      </div>
      <LabStatus tone={(side === "a" ? authResult : authzResult).startsWith("Ditolak") || (side === "a" ? authResult : authzResult).startsWith("Gagal") ? "bad" : "neutral"}>
        {side === "a"
          ? authResult || "Authentication: verifikasi token untuk mengetahui identitas pengguna."
          : authzResult || "Authorization: periksa role untuk menentukan apakah aksi publikasi diizinkan."}
      </LabStatus>
    </LabShell>
  );
}

export function EncodeLab({ pair }: { pair: Pair }) {
  const [side, setSide] = useState<"a" | "b">("a");
  const [plain, setPlain] = useState("UI & UX");
  const [encoded, setEncoded] = useState("UI%20%26%20UX");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");

  function choose(next: "a" | "b") {
    setSide(next);
    setResult("");
    setError("");
  }
  function reset() {
    setSide("a");
    setPlain("UI & UX");
    setEncoded("UI%20%26%20UX");
    setResult("");
    setError("");
  }
  function run() {
    setError("");
    try {
      if (side === "a") {
        const next = encodeURIComponent(plain);
        setResult(next);
        setEncoded(next);
      } else {
        const next = decodeURIComponent(encoded);
        setResult(next);
        setPlain(next);
      }
    } catch {
      setResult("");
      setError("Format percent-encoding tidak valid. Contoh yang benar: UI%20%26%20UX");
    }
  }

  return (
    <LabShell
      chip="Fungsi browser nyata"
      instruction="Pilih Encode atau Decode. Encode mengubah teks menjadi percent-encoding agar aman di URL; Decode mengembalikan teks asli. Keduanya tidak merahasiakan data."
      onReset={reset}
      note="encodeURIComponent('UI & UX') menghasilkan UI%20%26%20UX. Spasi menjadi %20 dan & menjadi %26."
    >
      <SideChooser pair={pair} side={side} onChange={choose}>
        <button type="button" className="primary-button" onClick={run}>{side === "a" ? "Encode teks" : "Decode teks"}</button>
      </SideChooser>
      <div className="encode-workbench">
        <label className="lab-input">{side === "a" ? "Teks asli" : "Teks ter-encode"}
          <input type="text" aria-label={side === "a" ? "Teks asli" : "Teks ter-encode"} value={side === "a" ? plain : encoded} onChange={e => {
            setResult(""); setError("");
            if (side === "a") setPlain(e.target.value);
            else setEncoded(e.target.value);
          }}/>
        </label>
        <div className="encode-output" aria-live="polite">
          <span>{side === "a" ? "HASIL ENCODE" : "HASIL DECODE"}</span>
          <output>{error || result || (side === "a" ? "Klik Encode teks untuk melihat hasilnya." : "Klik Decode teks untuk melihat hasilnya.")}</output>
        </div>
      </div>
      <LabStatus tone={error ? "bad" : result ? "good" : "neutral"}>
        {error || (result
          ? side === "a" ? `Encode: "${plain}" → "${result}". Aman dipakai sebagai komponen URL, tetapi bukan enkripsi.` : `Decode: "${encoded}" → "${result}". Teks asli berhasil dikembalikan.`
          : side === "a" ? "Encode belum dijalankan. Coba ubah teks lalu klik Encode teks." : "Decode belum dijalankan. Klik Decode teks untuk mengembalikan representasi asli.")}
      </LabStatus>
    </LabShell>
  );
}

export function OnlineLab({ pair }: { pair: Pair }) {
  const [side, setSide] = useState<"a" | "b">("a");
  const [online, setOnline] = useState(true);
  const [pending, setPending] = useState(0);
  const [synced, setSynced] = useState(0);
  const [syncing, setSyncing] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function clearTimer() {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  }
  useEffect(() => clearTimer, []);
  function reset() {
    clearTimer();
    setSide("a");
    setOnline(true);
    setPending(0);
    setSynced(0);
    setSyncing(false);
  }
  function choose(next: "a" | "b") {
    clearTimer();
    setSide(next);
    setOnline(next === "a");
    setPending(0);
    setSyncing(false);
  }
  function toggleConnection() {
    const next = !online;
    clearTimer();
    setSyncing(false);
    setOnline(next);
    setSide(next ? "a" : "b");
  }
  function addChange() {
    setPending(value => value + 1);
  }
  function sync() {
    if (!online || pending === 0 || syncing) return;
    const count = pending;
    setSyncing(true);
    timer.current = setTimeout(() => {
      setPending(0);
      setSynced(value => value + count);
      setSyncing(false);
      timer.current = null;
    }, 700);
  }

  return (
    <LabShell
      chip="Simulasi koneksi"
      instruction="Tambah perubahan lokal, lalu coba sinkronkan saat Online. Saat Offline, perubahan tetap tersimpan lokal dan menunggu koneksi; saat Online, perubahan bisa dikirim ke server."
      onReset={reset}
      note="Simulasi koneksi, bukan navigator.onLine nyata. Di aplikasi nyata, masih perlu menangani kegagalan server dan strategi cache."
    >
      <SideChooser pair={pair} side={side} onChange={choose} />
      <div className="online-actions">
        <button type="button" className="secondary-button" onClick={addChange}>Tambah perubahan lokal</button>
        <button type="button" className="secondary-button" onClick={toggleConnection}>{online ? "Putuskan koneksi" : "Sambungkan kembali"}</button>
        <button type="button" className="primary-button" onClick={sync} disabled={!online || pending === 0 || syncing}>{syncing ? "Menyinkronkan…" : "Sinkronkan perubahan"}</button>
      </div>
      <div className="lab-stage online-stage">
        <div className={`online-badge ${online ? "is-online" : "is-offline"}`}><span className="live-dot"/> {online ? "Online" : "Offline"}</div>
        <div className="online-grid">
          <div className="online-card"><span>PERUBAHAN LOKAL</span><strong>{pending} menunggu</strong><small>{online ? "Siap dikirim ke server." : "Disimpan sementara di perangkat."}</small></div>
          <div className="online-card"><span>SERVER</span><strong>{synced} tersinkron</strong><small>{online ? (syncing ? "Menerima perubahan…" : "Koneksi tersedia.") : "Tidak dapat dihubungi saat offline."}</small></div>
        </div>
      </div>
      <LabStatus tone={online ? "good" : "warn"}>
        {syncing ? `Online: mengirim ${pending} perubahan ke server…`
          : online
            ? pending > 0 ? `Online: ${pending} perubahan siap disinkronkan.` : `Online: semua perubahan tersinkron (${synced} total).`
            : `Offline: ${pending} perubahan menunggu di perangkat; sinkronisasi dinonaktifkan sampai koneksi kembali.`}
      </LabStatus>
    </LabShell>
  );
}
