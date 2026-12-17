"use client";

import { useState } from "react";
import type { Pair } from "@/lib/data";
import { LabShell, LabStatus, SideChooser } from "./lab-ui";

const filterItems = [
  { id: 1, name: "Fade In", category: "Motion", archived: false },
  { id: 2, name: "Ease In", category: "Motion", archived: true },
  { id: 3, name: "FIFO", category: "Programming", archived: false },
  { id: 4, name: "Padding", category: "Layout", archived: false },
  { id: 5, name: "Sync", category: "Programming", archived: true },
];
const filterCategories = ["Motion", "Programming", "Layout"];

export function IncludeExcludeLab({ pair }: { pair: Pair }) {
  const [side, setSide] = useState<"a" | "b">("a");
  const [included, setIncluded] = useState<string[]>(["Motion"]);
  const [excluded, setExcluded] = useState<string[]>(["Programming"]);

  function toggle(category: string) {
    if (side === "a") setIncluded(list => list.includes(category) ? list.filter(item => item !== category) : [...list, category]);
    else setExcluded(list => list.includes(category) ? list.filter(item => item !== category) : [...list, category]);
  }
  function reset() {
    setSide("a");
    setIncluded(["Motion"]);
    setExcluded(["Programming"]);
  }
  const selected = side === "a" ? included : excluded;
  const visible = side === "a"
    ? filterItems.filter(item => included.includes(item.category))
    : filterItems.filter(item => !excluded.includes(item.category));

  return (
    <LabShell
      chip="Kriteria filter"
      instruction="Pilih Include atau Exclude lalu klik kategori. Include hanya memasukkan item dengan kategori yang dipilih; Exclude membuang item dengan kategori yang dikecualikan dan mempertahankan sisanya."
      onReset={reset}
      note="Keduanya dapat digabung dalam aplikasi nyata: misalnya sertakan Motion lalu kecualikan yang berstatus arsip."
    >
      <SideChooser pair={pair} side={side} onChange={setSide} />
      <div className="lab-stage filters-stage">
        <div className="filter-pick">
          {filterCategories.map(category => {
            const active = selected.includes(category);
            return <button type="button" key={category} className={active ? "is-active" : ""} aria-pressed={active} onClick={() => toggle(category)}>{side === "a" ? `Sertakan ${category}` : `Kecualikan ${category}`}</button>;
          })}
        </div>
        <div className="filter-list" aria-live="polite">
          <span>{side === "a" ? "HASIL INCLUDE" : "HASIL EXCLUDE"} · {visible.length} dari {filterItems.length} item</span>
          {visible.length ? visible.map(item => <div key={item.id} className="filter-item"><strong>{item.name}</strong><small>{item.category}{item.archived ? " · arsip" : ""}</small></div>) : <p className="filter-empty">Tidak ada item yang lolos kriteria ini.</p>}
        </div>
      </div>
      <LabStatus>
        {side === "a"
          ? `Include: hanya kategori yang dicentang yang masuk (${included.join(", ") || "tidak ada"}); hasil ${visible.length} dari ${filterItems.length} item.`
          : `Exclude: kategori yang dikecualikan dibuang (${excluded.join(", ") || "tidak ada"}); hasil ${visible.length} dari ${filterItems.length} item.`}
      </LabStatus>
    </LabShell>
  );
}

export function UnionIntersectionLab({ pair }: { pair: Pair }) {
  const universe = ["ui", "css", "react", "js"];
  const [side, setSide] = useState<"a" | "b">("a");
  const [teamA, setTeamA] = useState(["ui", "css", "react"]);
  const [teamB, setTeamB] = useState(["css", "js", "react"]);

  function toggle(team: "a" | "b", tag: string) {
    const setter = team === "a" ? setTeamA : setTeamB;
    setter(list => list.includes(tag) ? list.filter(item => item !== tag) : [...list, tag]);
  }
  function reset() {
    setSide("a");
    setTeamA(["ui", "css", "react"]);
    setTeamB(["css", "js", "react"]);
  }
  const result = universe.filter(tag => side === "a" ? teamA.includes(tag) || teamB.includes(tag) : teamA.includes(tag) && teamB.includes(tag));

  return (
    <LabShell
      chip="Operasi himpunan"
      instruction="Centang tag pada himpunan A dan B. Union menampilkan semua tag unik dari kedua himpunan; Intersection hanya tag yang ada di keduanya."
      onReset={reset}
      note="Union menghapus duplikat; tag 'css' dan 'react' yang ada di kedua himpunan hanya muncul sekali pada hasil Union."
    >
      <SideChooser pair={pair} side={side} onChange={setSide} />
      <div className="lab-stage sets-stage">
        <div className="sets-grid">
          <div className="set-card"><span>HIMPUNAN A</span>{universe.map(tag => <label key={tag}><input type="checkbox" checked={teamA.includes(tag)} onChange={() => toggle("a", tag)} aria-label={`Tag ${tag} di himpunan A`}/>{tag}</label>)}</div>
          <div className="set-card"><span>HIMPUNAN B</span>{universe.map(tag => <label key={tag}><input type="checkbox" checked={teamB.includes(tag)} onChange={() => toggle("b", tag)} aria-label={`Tag ${tag} di himpunan B`}/>{tag}</label>)}</div>
        </div>
        <div className="set-result" aria-live="polite">
          <span>{side === "a" ? "A ∪ B · UNION" : "A ∩ B · INTERSECTION"} · {result.length} tag</span>
          <div>{result.length ? result.map(tag => <code key={tag}>{tag}</code>) : <p>Himpunan hasil kosong.</p>}</div>
        </div>
      </div>
      <LabStatus>
        {side === "a"
          ? `Union: gabungan semua tag unik = {${result.join(", ")}} (${result.length} tag).`
          : `Intersection: tag yang ada di A dan B sekaligus = {${result.join(", ")}} (${result.length} tag).`}
      </LabStatus>
    </LabShell>
  );
}

export function ParentChildLab({ pair }: { pair: Pair }) {
  const [side, setSide] = useState<"a" | "b">("a");
  const [children, setChildren] = useState(["Simpan", "Batal"]);
  const [selected, setSelected] = useState("Simpan");
  const [nextIndex, setNextIndex] = useState(1);

  function addChild() {
    if (children.length >= 6) return;
    const label = `Aksi ${nextIndex}`;
    setChildren(list => [...list, label]);
    setNextIndex(value => value + 1);
  }
  function reset() {
    setSide("a");
    setChildren(["Simpan", "Batal"]);
    setSelected("Simpan");
    setNextIndex(1);
  }

  return (
    <LabShell
      chip="Pohon DOM"
      instruction="Pilih Parent atau Child. Parent adalah wadah toolbar yang memiliki banyak child langsung; Child adalah tombol anggota yang menunjuk kembali ke satu parent."
      onReset={reset}
      note="parentElement hanya naik satu tingkat. Cucu di dalam child bukan child langsung dari toolbar."
    >
      <SideChooser pair={pair} side={side} onChange={setSide}>
        {side === "a" && <button type="button" className="primary-button" onClick={addChild} disabled={children.length >= 6}>Tambah child</button>}
      </SideChooser>
      <div className="lab-stage dom-stage">
        <div className={`dom-parent ${side === "a" ? "is-active" : ""}`}>
          <div className="dom-parent-label">div.toolbar <span>parent · {children.length} child</span></div>
          <div className="dom-children">
            {children.map(child => (
              <button type="button" key={child} className={`dom-child ${side === "b" && selected === child ? "is-active" : ""}`} onClick={() => setSelected(child)} aria-pressed={side === "b" ? selected === child : undefined}>{child}</button>
            ))}
          </div>
        </div>
        <div className="dom-result" aria-live="polite">
          {side === "a"
            ? <><span>toolbar.children.length</span><strong>{children.length}</strong><small>child langsung: {children.join(", ")}</small></>
            : <><span>child terpilih: {selected}</span><strong>parentElement → div.toolbar</strong><small>toolbar.children.length = {children.length}</small></>}
        </div>
      </div>
      <LabStatus>
        {side === "a"
          ? `Parent: div.toolbar memiliki ${children.length} child langsung (${children.join(", ")}); menambah child memperbanyak isi parent.`
          : `Child: tombol ${selected} berada langsung di dalam div.toolbar; parentElement-nya adalah div tersebut.`}
      </LabStatus>
    </LabShell>
  );
}

export function RelationLab({ pair }: { pair: Pair }) {
  const categories: Record<string, string[]> = {
    Motion: ["Fade In", "Slide In", "Ease In"],
    Programming: ["FIFO", "Sync", "Map"],
    Layout: ["Padding", "Flex"],
  };
  const terms = ["Fade In", "Slide In", "FIFO"];
  const tags = ["ui", "css", "animation", "data"];
  const initialTags: Record<string, string[]> = {
    "Fade In": ["ui", "css"],
    "Slide In": ["css", "animation"],
    "FIFO": ["data"],
  };
  const [side, setSide] = useState<"a" | "b">("a");
  const [category, setCategory] = useState("Motion");
  const [termTags, setTermTags] = useState(initialTags);

  function toggleTag(term: string, tag: string) {
    setTermTags(map => ({
      ...map,
      [term]: map[term].includes(tag) ? map[term].filter(item => item !== tag) : [...map[term], tag],
    }));
  }
  function reset() {
    setSide("a");
    setCategory("Motion");
    setTermTags(initialTags);
  }

  return (
    <LabShell
      chip="Relasi data"
      instruction="One to Many: satu kategori punya banyak istilah, tetapi setiap istilah hanya punya satu category_id. Many to Many: satu istilah punya banyak tag dan satu tag dipakai banyak istilah."
      onReset={reset}
      note="Di database, One to Many memakai foreign key category_id pada tabel istilah. Many to Many membutuhkan tabel penghubung term_tags (term_id, tag_id)."
    >
      <SideChooser pair={pair} side={side} onChange={setSide} />
      <div className="lab-stage relation-stage">
        {side === "a" ? (
          <>
            <label className="lab-slider">Pilih kategori
              <select value={category} onChange={e => setCategory(e.target.value)} aria-label="Pilih kategori">
                {Object.keys(categories).map(name => <option key={name}>{name}</option>)}
              </select>
              <output>{categories[category].length} istilah</output>
            </label>
            <div className="relation-map">
              <div className="relation-parent">{category}<span>satu kategori</span></div>
              <div className="relation-arrow" aria-hidden="true">→</div>
              <div className="relation-children">{categories[category].map(term => <code key={term}>{term}<small>category_id: {category.toLowerCase()}</small></code>)}</div>
            </div>
          </>
        ) : (
          <>
            <div className="relation-matrix">
              <div className="relation-matrix-head"><span>istilah</span>{tags.map(tag => <span key={tag}>{tag}</span>)}</div>
              {terms.map(term => <div className="relation-matrix-row" key={term}><strong>{term}</strong>{tags.map(tag => <input key={tag} type="checkbox" checked={termTags[term].includes(tag)} onChange={() => toggleTag(term, tag)} aria-label={`${term} memiliki tag ${tag}`}/>)}</div>)}
            </div>
            <div className="relation-inverse"><span>TAG → ISTILAH</span>{tags.map(tag => {
              const owners = terms.filter(term => termTags[term].includes(tag));
              return <p key={tag}><code>{tag}</code><span>{owners.join(", ") || "—"}</span></p>;
            })}</div>
          </>
        )}
      </div>
      <LabStatus>
        {side === "a"
          ? `One to Many: kategori ${category} memiliki ${categories[category].length} istilah, dan setiap istilah menunjuk satu category_id (${categories[category].join(", ")}).`
          : `Many to Many: ${terms.map(term => `${term} → [${termTags[term].join(", ") || "-"}]`).join("; ")}. Satu tag dapat dimiliki banyak istilah.`}
      </LabStatus>
    </LabShell>
  );
}

export function AccessLab({ pair }: { pair: Pair }) {
  const allowlist = ["lexipair.id", "kampus.ac.id"];
  const blocklist = ["spam.test"];
  const [side, setSide] = useState<"a" | "b">("a");
  const [domain, setDomain] = useState("lexipair.id");
  const [checked, setChecked] = useState<{ domain: string; allowed: boolean } | null>(null);

  function choose(next: "a" | "b") {
    setSide(next);
    setChecked(null);
  }
  function check() {
    const value = domain.trim().toLowerCase();
    setChecked({ domain: value, allowed: side === "a" ? allowlist.includes(value) : !blocklist.includes(value) });
  }
  function reset() {
    setSide("a");
    setDomain("lexipair.id");
    setChecked(null);
  }

  return (
    <LabShell
      chip="Domain checker"
      instruction="Pilih Whitelist (allowlist) atau Blacklist (blocklist), lalu periksa domain. Whitelist hanya mengizinkan yang tercantum; Blacklist menolak yang tercantum dan mengizinkan sisanya."
      onReset={reset}
      note="Istilah allowlist/blocklist lebih netral dan sering dipakai di dokumentasi keamanan. Perhatikan bahwa domain di luar whitelist ditolak."
    >
      <SideChooser pair={pair} side={side} onChange={choose}>
        <button type="button" className="primary-button" onClick={check}>Periksa domain</button>
      </SideChooser>
      <div className="lab-stage access-stage">
        <div className="access-lists">
          <div className={`access-list ${side === "a" ? "is-active" : ""}`}><span>ALLOWLIST · izinkan hanya ini</span>{allowlist.map(item => <code key={item}>{item}</code>)}</div>
          <div className={`access-list ${side === "b" ? "is-active" : ""}`}><span>BLOCKLIST · tolak ini</span>{blocklist.map(item => <code key={item}>{item}</code>)}</div>
        </div>
        <label className="lab-input">Domain yang diperiksa
          <input type="text" aria-label="Domain yang diperiksa" value={domain} onChange={e => { setDomain(e.target.value); setChecked(null); }} placeholder="contoh: spam.test"/>
        </label>
        <div className="access-samples"><span>Coba:</span>{["lexipair.id", "spam.test", "acak.dev"].map(item => <button type="button" key={item} onClick={() => { setDomain(item); setChecked(null); }}>{item}</button>)}</div>
        <div className={`access-result ${checked ? checked.allowed ? "is-allowed" : "is-denied" : ""}`} aria-live="polite">
          {checked ? <><strong>{checked.allowed ? "DIIZINKAN ✓" : "DITOLAK ✗"}</strong><span>{checked.domain} {checked.allowed ? (side === "a" ? "ada di allowlist." : "tidak ada di blocklist.") : (side === "a" ? "tidak ada di allowlist." : "terdaftar di blocklist.")}</span></> : <span>Klik Periksa domain untuk melihat keputusan.</span>}
        </div>
      </div>
      <LabStatus tone={checked ? checked.allowed ? "good" : "bad" : "neutral"}>
        {checked
          ? side === "a"
            ? `Whitelist: ${checked.domain} ${checked.allowed ? "terdaftar di allowlist sehingga diizinkan" : "tidak terdaftar sehingga ditolak"}.`
            : `Blacklist: ${checked.domain} ${checked.allowed ? "tidak terdaftar sehingga diizinkan" : "terdaftar sehingga ditolak"}.`
          : side === "a" ? "Whitelist (allowlist): default menolak; hanya daftar izin yang lolos." : "Blacklist (blocklist): default mengizinkan; hanya daftar blokir yang ditolak."}
      </LabStatus>
    </LabShell>
  );
}

export function VisibilityLab({ pair }: { pair: Pair }) {
  const [side, setSide] = useState<"a" | "b">("a");
  const [publicValue, setPublicValue] = useState(0);
  const [privateValue, setPrivateValue] = useState(0);
  const [message, setMessage] = useState("");

  function choose(next: "a" | "b") {
    setSide(next);
    setMessage("");
  }
  function readPublic() {
    setMessage(`counter.value dapat dibaca dari luar class: nilainya ${publicValue}.`);
  }
  function mutatePublic() {
    const next = publicValue + 1;
    setPublicValue(next);
    setMessage(`counter.value diubah langsung dari luar class menjadi ${next}.`);
  }
  function forcePrivateRead() {
    setMessage("Akses ditolak: field #value bersifat private dan hanya dapat diakses dari dalam class Counter.");
  }
  function callIncrement() {
    const next = privateValue + 1;
    setPrivateValue(next);
    setMessage(`increment() berjalan di dalam class; #value sekarang ${next}. Method publik boleh mengakses field private.`);
  }
  function reset() {
    setSide("a");
    setPublicValue(0);
    setPrivateValue(0);
    setMessage("");
  }

  return (
    <LabShell
      chip="Enkapsulasi class"
      instruction="Pilih Public atau Private. Field public value bisa dibaca/diubah dari luar class; field private #value hanya bisa diakses lewat method di dalam class, seperti increment()."
      onReset={reset}
      note="Simulasi perilaku class JavaScript. Private field (#value) bukan enkripsi dan tidak menggantikan pemeriksaan izin di server."
    >
      <SideChooser pair={pair} side={side} onChange={choose} />
      <div className="lab-stage visibility-stage">
        <pre className="visibility-code"><code>{side === "a" ? "class Counter {\n  value = 0;\n}" : "class Counter {\n  #value = 0;\n  increment() { this.#value++; }\n}"}</code></pre>
        <div className="visibility-cards">
          <div className={`visibility-card ${side === "a" ? "is-active" : ""}`}><span>FIELD PUBLIC</span><strong>counter.value = {publicValue}</strong><small>dapat diakses dari luar class</small></div>
          <div className={`visibility-card ${side === "b" ? "is-active" : ""}`}><span>FIELD PRIVATE</span><strong>{side === "b" ? `#value = ${privateValue}` : "#value = tidak terlihat"}</strong><small>hanya lewat method di dalam class</small></div>
        </div>
        <div className="visibility-actions">
          {side === "a" ? (
            <><button type="button" className="secondary-button" onClick={readPublic}>Baca nilai publik</button><button type="button" className="primary-button" onClick={mutatePublic}>Ubah nilai publik +1</button></>
          ) : (
            <><button type="button" className="secondary-button" onClick={forcePrivateRead}>Paksa baca #value dari luar</button><button type="button" className="primary-button" onClick={callIncrement}>Panggil increment()</button></>
          )}
        </div>
      </div>
      <LabStatus tone={message.startsWith("Akses ditolak") ? "bad" : message ? "good" : "neutral"}>
        {message || (side === "a" ? "Public: tidak ada batas akses dari luar class untuk field value." : "Private: akses dari luar class ditolak; method publik increment() tetap bisa mengubah nilai internal.")}
      </LabStatus>
    </LabShell>
  );
}
