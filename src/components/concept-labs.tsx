"use client";

import { useEffect, useRef, useState } from "react";
import { Play, RotateCcw } from "lucide-react";

export function RateLimitLab() {
  const [events, setEvents] = useState<number[]>([]);
  const [debounced, setDebounced] = useState<number[]>([]);
  const [throttled, setThrottled] = useState<number[]>([]);
  const [pending, setPending] = useState(false);
  const [burst, setBurst] = useState(false);
  const start = useRef<number | null>(null);
  const last = useRef(-Infinity);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scheduled = useRef<ReturnType<typeof setTimeout>[]>([]);
  const threshold = 300;

  function clearTimers() {
    if (timer.current) clearTimeout(timer.current);
    scheduled.current.forEach(clearTimeout);
    scheduled.current = [];
  }
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
    scheduled.current.forEach(clearTimeout);
  }, []);

  function reset() {
    clearTimers(); start.current = null; last.current = -Infinity;
    setEvents([]); setDebounced([]); setThrottled([]); setPending(false); setBurst(false);
  }
  function click() {
    const now = performance.now();
    if (start.current === null) start.current = now;
    const time = Math.round(now - start.current);
    setEvents(items => [...items, time].slice(-20));
    if (timer.current) clearTimeout(timer.current);
    setPending(true);
    timer.current = setTimeout(() => {
      setDebounced(items => [...items, Math.round(performance.now() - start.current!)].slice(-20));
      setPending(false);
    }, threshold);
    if (now - last.current >= threshold) {
      last.current = now;
      setThrottled(items => [...items, time].slice(-20));
    }
  }
  function simulate() {
    reset(); setBurst(true); click();
    scheduled.current = [100, 200, 700].map(delay => setTimeout(click, delay));
    scheduled.current.push(setTimeout(() => setBurst(false), 1050));
  }
  return <section className="playground concept-lab" id="playground" aria-labelledby="rate-title">
    <div className="section-heading"><h2 id="rate-title"><span className="live-dot"/> Playground interaktif</h2><span className="section-chip">Timer browser nyata</span></div>
    <div className="lab-body"><p className="demo-instructions">Klik beberapa kali dengan cepat. Kedua pendekatan menerima event yang sama: debounce menunggu jeda 300 ms, throttle hanya menerima satu eksekusi per 300 ms.</p>
      <div className="lab-actions"><button className="primary-button" disabled={burst} onClick={click}>Kirim event klik</button><button className="secondary-button" disabled={burst} onClick={simulate}><Play size={15}/> Simulasikan 4 klik</button><button className="secondary-button" onClick={reset} aria-label="Reset demo"><RotateCcw size={15}/> Reset</button></div>
      <div className="event-input"><span>Event masuk</span><strong>{events.length}</strong><p>{events.length ? events.map(time => `${time} ms`).join(" → ") : "Belum ada event. Coba tombol di atas."}</p></div>
      <div className="lab-comparison" aria-live="polite">
        <div><span className="eyebrow">TRAILING DEBOUNCE</span><strong>{debounced.length}<small> eksekusi</small></strong><p>{pending ? "Menunggu jeda 300 ms…" : debounced.length ? "Aksi berjalan setelah jeda input." : "Menunggu input."}</p><output>{debounced.map(time => `${time} ms`).join(" · ") || "—"}</output></div>
        <div><span className="eyebrow">LEADING THROTTLE</span><strong>{throttled.length}<small> eksekusi</small></strong><p>Klik pertama langsung dijalankan; klik terlalu dekat diabaikan.</p><output>{throttled.map(time => `${time} ms`).join(" · ") || "—"}</output></div>
      </div><p className="lab-note">Waktu relatif terhadap klik pertama. Penjadwalan browser dapat sedikit terlambat; daftar menampilkan hingga 20 event terakhir. Reset juga membatalkan timer yang sedang menunggu.</p>
    </div>
  </section>;
}

export function EncryptionLab() {
  const [text, setText] = useState("Halo LexiPair");
  const [cipher, setCipher] = useState("");
  const [plain, setPlain] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const payload = useRef<{ key: CryptoKey; iv: Uint8Array<ArrayBuffer>; bytes: ArrayBuffer } | null>(null);
  const generation = useRef(0);
  useEffect(() => () => { generation.current++; }, []);

  function reset() {
    generation.current++; payload.current = null;
    setText("Halo LexiPair"); setCipher(""); setPlain(""); setBusy(false); setError("");
  }
  async function encrypt() {
    const current = ++generation.current;
    setBusy(true); setError(""); setPlain(""); setCipher(""); payload.current = null;
    try {
      if (!globalThis.crypto?.subtle) throw new Error("Web Crypto tidak tersedia. Buka aplikasi melalui HTTPS atau localhost.");
      const key = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const bytes = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(text));
      if (current !== generation.current) return;
      payload.current = { key, iv, bytes };
      setCipher(Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, "0")).join(""));
    } catch (e) { if (current === generation.current) setError(e instanceof Error ? e.message : "Enkripsi gagal."); }
    finally { if (current === generation.current) setBusy(false); }
  }
  async function decrypt() {
    if (!payload.current) return;
    const current = generation.current;
    const { key, iv, bytes } = payload.current;
    setBusy(true); setError("");
    try {
      const result = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, bytes);
      if (current === generation.current) setPlain(new TextDecoder().decode(result));
    } catch { if (current === generation.current) setError("Dekripsi gagal. Enkripsi ulang pesan untuk mencoba kembali."); }
    finally { if (current === generation.current) setBusy(false); }
  }
  return <section className="playground concept-lab" id="playground" aria-labelledby="crypto-title">
    <div className="section-heading"><h2 id="crypto-title"><span className="live-dot"/> Playground interaktif</h2><span className="section-chip">AES-GCM · Web Crypto</span></div>
    <div className="lab-body"><p className="demo-instructions">Tulis pesan, klik Encrypt, lalu Decrypt untuk membacanya kembali. Enkripsi dijalankan di browser dengan kunci dan IV baru setiap kali.</p>
      <label className="lab-input">Pesan asli<textarea maxLength={500} rows={3} value={text} disabled={busy} onChange={e => { generation.current++; setText(e.target.value); setCipher(""); setPlain(""); setError(""); payload.current = null; }}/><span>{text.length}/500 karakter</span></label>
      <div className="lab-actions"><button className="primary-button" disabled={busy || !text.trim()} onClick={encrypt}>Encrypt pesan</button><button className="secondary-button" disabled={busy || !cipher} onClick={decrypt}>Decrypt hasil</button><button className="secondary-button" onClick={reset} aria-label="Reset demo"><RotateCcw size={15}/> Reset</button></div>
      <div className="lab-comparison" aria-live="polite"><div><h3>Ciphertext <span className="small-label">HEX</span></h3><output className="cipher-output">{cipher || "Hasil enkripsi akan muncul di sini."}</output></div><div><h3>Hasil dekripsi</h3><output className="plain-output">{plain || "Klik Decrypt setelah pesan dienkripsi."}</output></div></div>
      {error && <p role="alert" className="lab-error">{error}</p>}
      <p className="lab-note">{busy ? "Sedang memproses… " : ""}Tidak ada data dikirim ke server. Kunci hanya ada di memori demo, hilang ketika halaman ditutup. Hex hanya format tampilan ciphertext, bukan algoritma enkripsinya.</p>
    </div>
  </section>;
}
