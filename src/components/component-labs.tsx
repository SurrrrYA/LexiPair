"use client";

import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import type { Pair } from "@/lib/data";
import { LabShell, LabStatus, SideChooser } from "./lab-ui";

export function SelectComboboxLab({ pair }: { pair: Pair }) {
  const options = ["Animasi & Efek", "Layout & Geometri", "Interaksi & UI State", "Komponen UI & Dropdown", "Logika & Pemrograman"];
  const [side, setSide] = useState<"a" | "b">("a");
  const [selected, setSelected] = useState(options[0]);
  const [query, setQuery] = useState("");
  const [comboSelected, setComboSelected] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const filtered = options.filter(option => option.toLowerCase().includes(query.trim().toLowerCase()));
  function choose(next: "a" | "b") { setSide(next); setOpen(false); }
  function reset() { setSide("a"); setSelected(options[0]); setQuery(""); setComboSelected(""); setOpen(false); setActiveIndex(0); }
  function selectOption(option: string) { setComboSelected(option); setQuery(option); setOpen(false); }
  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") { setOpen(false); return; }
    if (event.key === "ArrowDown") { event.preventDefault(); setOpen(true); setActiveIndex(index => Math.min(filtered.length - 1, index + 1)); return; }
    if (event.key === "ArrowUp") { event.preventDefault(); setActiveIndex(index => Math.max(0, index - 1)); return; }
    if (event.key === "Enter" && open && filtered[activeIndex]) { event.preventDefault(); selectOption(filtered[activeIndex]); }
  }

  return (
    <LabShell
      chip="Pemilih & pencarian"
      instruction="Pilih Select untuk memilih dari daftar tetap, atau Combobox untuk mengetik, memfilter saran, lalu memilih salah satu opsi."
      onReset={reset}
      note="Combobox menggabungkan input teks dengan listbox. Tekan panah, Enter, atau Escape untuk navigasi keyboard."
    >
      <SideChooser pair={pair} side={side} onChange={choose} />
      <div className="lab-stage cl-stage">
        {side === "a" ? (
          <label className="cl-field">Kategori
            <select aria-label="Pilih kategori select" value={selected} onChange={e => setSelected(e.target.value)}>
              {options.map(option => <option key={option}>{option}</option>)}
            </select>
          </label>
        ) : (
          <div className="cl-combo">
            <label className="cl-field">Cari kategori
              <div className="cl-combo-input">
                <input
                  type="text"
                  role="combobox"
                  aria-label="Cari pilihan combobox"
                  aria-expanded={open}
                  aria-controls="cl-combo-list"
                  aria-autocomplete="list"
                  value={query}
                  placeholder="Ketik untuk memfilter..."
                  onFocus={() => setOpen(true)}
                  onChange={e => { setQuery(e.target.value); setComboSelected(""); setOpen(true); setActiveIndex(0); }}
                  onKeyDown={onKeyDown}
                />
                <button type="button" className="icon-button" aria-label="Buka daftar combobox" onClick={() => setOpen(value => !value)}>▾</button>
              </div>
            </label>
            {open && (
              <ul id="cl-combo-list" role="listbox" className="cl-listbox" aria-label="Saran kategori">
                {filtered.length ? filtered.map((option, index) => (
                  <li
                    key={option}
                    role="option"
                    aria-selected={comboSelected === option}
                    className={index === activeIndex ? "is-active" : ""}
                    onMouseDown={e => e.preventDefault()}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => selectOption(option)}
                  >{option}</li>
                )) : <li className="cl-empty">Tidak ada hasil untuk "{query}".</li>}
              </ul>
            )}
          </div>
        )}
      </div>
      <LabStatus>
        {side === "a"
          ? `Select: memilih "${selected}" dari daftar tetap; pengguna tidak bisa mengetik untuk memfilter.`
          : comboSelected ? `Combobox: mengetik "${query}" memfilter daftar lalu memilih "${comboSelected}".` : `Combobox: ketik untuk memfilter ${options.length} opsi, lalu pilih dari daftar saran.`}
      </LabStatus>
    </LabShell>
  );
}

export function DropdownMenuSelectLab({ pair }: { pair: Pair }) {
  const actions = ["Duplikat", "Arsipkan", "Hapus"];
  const values = ["Motion", "Layout", "UI State"];
  const [side, setSide] = useState<"a" | "b">("a");
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectOpen, setSelectOpen] = useState(false);
  const [action, setAction] = useState("");
  const [selected, setSelected] = useState("Motion");

  function choose(next: "a" | "b") { setSide(next); setMenuOpen(false); setSelectOpen(false); }
  function reset() { setSide("a"); setMenuOpen(false); setSelectOpen(false); setAction(""); setSelected("Motion"); }

  return (
    <LabShell
      chip="Menu aksi vs pilihan nilai"
      instruction="Dropdown Menu berisi perintah aksi yang dijalankan saat diklik. Select menampilkan nilai yang sedang dipilih dan dipakai sebagai field formulir."
      onReset={reset}
      note="Menu aksi menjalankan sesuatu (Duplikat, Hapus); Select menyimpan satu nilai (Motion, Layout)."
    >
      <SideChooser pair={pair} side={side} onChange={choose} />
      <div className="lab-stage cl-stage">
        {side === "a" ? (
          <div className="cl-menu-anchor">
            <button type="button" className="secondary-button" aria-haspopup="menu" aria-expanded={menuOpen} aria-label="Buka menu aksi" onClick={() => setMenuOpen(value => !value)}>⋯ Aksi</button>
            {menuOpen && (
              <ul role="menu" className="cl-menu" aria-label="Menu aksi">
                {actions.map(item => <li role="none" key={item}><button type="button" role="menuitem" onClick={() => { setMenuOpen(false); setAction(item); }}>{item}</button></li>)}
              </ul>
            )}
            {action && <p className="cl-action-note">Terakhir dijalankan: <b>{action}</b></p>}
          </div>
        ) : (
          <div className="cl-menu-anchor">
            <button type="button" className="secondary-button" aria-haspopup="listbox" aria-expanded={selectOpen} aria-label="Buka pilihan kategori" onClick={() => setSelectOpen(value => !value)}>{selected} ▾</button>
            {selectOpen && (
              <ul role="listbox" className="cl-menu" aria-label="Pilihan kategori">
                {values.map(value => (
                  <li key={value} role="option" aria-selected={selected === value} tabIndex={-1} onClick={() => { setSelected(value); setSelectOpen(false); }}>{selected === value ? "✓ " : ""}{value}</li>
                ))}
              </ul>
            )}
            <p className="cl-action-note">Nilai field: <b>{selected}</b></p>
          </div>
        )}
      </div>
      <LabStatus>
        {side === "a"
          ? action ? `Dropdown Menu: aksi "${action}" dijalankan dari menu; tidak ada nilai formulir yang dipilih.` : "Dropdown Menu: klik tombol Aksi untuk membuka daftar perintah."
          : `Select: nilai terpilih adalah "${selected}" dan ditampilkan di tombol kontrol.`}
      </LabStatus>
    </LabShell>
  );
}

export function PopoverTooltipLab({ pair }: { pair: Pair }) {
  const [side, setSide] = useState<"a" | "b">("a");
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [followed, setFollowed] = useState(false);

  function choose(next: "a" | "b") { setSide(next); setOpen(false); setHovered(false); setFocused(false); setFollowed(false); }
  function reset() { setSide("a"); setOpen(false); setHovered(false); setFocused(false); setFollowed(false); }
  const tooltipVisible = side === "b" && (hovered || focused);

  return (
    <LabShell
      chip="Overlay informasi"
      instruction="Popover dibuka dengan klik dan boleh berisi konten interaktif. Tooltip muncul saat hover atau fokus, hanya berisi teks singkat, lalu hilang saat pointer pergi."
      onReset={reset}
      note="Tooltip tidak boleh menjadi satu-satunya tempat untuk tombol atau informasi penting; pengguna sentuh tidak bisa hover."
    >
      <SideChooser pair={pair} side={side} onChange={choose} />
      <div className="lab-stage cl-stage">
        <div className="cl-pop-anchor">
          <button
            type="button"
            className="secondary-button cl-trigger"
            aria-label="Info profil"
            aria-expanded={side === "a" ? open : undefined}
            onClick={() => { if (side === "a") setOpen(value => !value); }}
            onMouseEnter={() => { if (side === "b") setHovered(true); }}
            onMouseLeave={() => { if (side === "b") setHovered(false); }}
            onFocus={() => { if (side === "b") setFocused(true); }}
            onBlur={() => { if (side === "b") setFocused(false); }}
          >ℹ Info</button>
          {side === "a" && open && (
            <div className="cl-popover" role="dialog" aria-label="Popover profil">
              <strong>Ayu · UI Designer</strong>
              <p>Konten interaktif di dalam popover.</p>
              <button type="button" className="primary-button" onClick={() => setFollowed(value => !value)}>{followed ? "Sudah diikuti ✓" : "Ikuti"}</button>
            </div>
          )}
          {tooltipVisible && <span className="cl-tooltip" role="tooltip">Info singkat: klik untuk detail</span>}
        </div>
      </div>
      <LabStatus>
        {side === "a"
          ? open ? (followed ? "Popover: panel tetap terbuka dan tombol Ikuti di dalamnya bisa diklik." : "Popover: terbuka karena klik; panel berisi konten interaktif.") : "Popover: klik tombol Info untuk membuka panel interaktif."
          : tooltipVisible ? "Tooltip: muncul saat hover/fokus dan hanya berisi teks singkat non-interaktif." : "Tooltip: arahkan pointer atau fokus keyboard ke tombol Info."}
      </LabStatus>
    </LabShell>
  );
}

export function AccordionTabsLab({ pair }: { pair: Pair }) {
  const sections = [
    { title: "Apa itu LexiPair?", body: "Kamus visual pasangan istilah teknis dengan contoh interaktif." },
    { title: "Apakah gratis?", body: "Ya. Semua materi dan playground dapat diakses tanpa login." },
    { title: "Bagaimana cara belajar?", body: "Baca ringkasan, lihat contoh kasus, lalu coba sendiri playground-nya." },
  ];
  const [side, setSide] = useState<"a" | "b">("a");
  const [openIds, setOpenIds] = useState<number[]>([0]);
  const [activeTab, setActiveTab] = useState(0);

  function choose(next: "a" | "b") { setSide(next); setOpenIds([0]); setActiveTab(0); }
  function reset() { setSide("a"); setOpenIds([0]); setActiveTab(0); }
  function toggle(id: number) { setOpenIds(ids => ids.includes(id) ? ids.filter(item => item !== id) : [...ids, id]); }

  return (
    <LabShell
      chip="Pengelompokan konten"
      instruction="Accordion membuka-menutup bagian di tempat yang sama dan beberapa bagian boleh terbuka bersamaan. Tabs hanya menampilkan satu panel aktif saat tab dipilih."
      onReset={reset}
      note="Accordion memakai tombol aria-expanded; Tabs memakai role tablist, tab, dan tabpanel."
    >
      <SideChooser pair={pair} side={side} onChange={choose} />
      <div className="lab-stage cl-stage cl-panel-stage">
        {side === "a" ? (
          <div className="cl-accordion">
            {sections.map((section, index) => {
              const isOpen = openIds.includes(index);
              return (
                <div className="cl-accordion-item" key={section.title}>
                  <button type="button" aria-expanded={isOpen} onClick={() => toggle(index)}>{section.title}<span>{isOpen ? "−" : "+"}</span></button>
                  {isOpen && <p>{section.body}</p>}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="cl-tabs">
            <div role="tablist" aria-label="Tab informasi" className="cl-tablist">
              {sections.map((section, index) => (
                <button key={section.title} type="button" role="tab" aria-selected={activeTab === index} onClick={() => setActiveTab(index)}>{section.title}</button>
              ))}
            </div>
            <div role="tabpanel" className="cl-tabpanel">
              <strong>{sections[activeTab].title}</strong><p>{sections[activeTab].body}</p>
            </div>
          </div>
        )}
      </div>
      <LabStatus>
        {side === "a"
          ? `Accordion: ${openIds.length} bagian terbuka (${openIds.map(id => sections[id].title).join(", ") || "tidak ada"}); beberapa bagian boleh terbuka bersamaan.`
          : `Tabs: hanya panel "${sections[activeTab].title}" yang aktif; panel lain disembunyikan.`}
      </LabStatus>
    </LabShell>
  );
}

export function ModalDrawerLab({ pair }: { pair: Pair }) {
  const [side, setSide] = useState<"a" | "b">("a");
  const [open, setOpen] = useState(false);

  function choose(next: "a" | "b") { setSide(next); setOpen(false); }
  function reset() { setSide("a"); setOpen(false); }

  return (
    <LabShell
      chip="Overlay & panel"
      instruction="Modal muncul di tengah dengan backdrop yang memblokir halaman. Drawer muncul dari sisi layar sehingga sebagian halaman masih terlihat."
      onReset={reset}
      note="Modal cocok untuk konfirmasi yang butuh fokus penuh; Drawer cocok untuk filter, navigasi, atau detail samping."
    >
      <SideChooser pair={pair} side={side} onChange={choose}>
        <button type="button" className="primary-button" onClick={() => setOpen(true)}>{side === "a" ? "Buka modal" : "Buka drawer"}</button>
      </SideChooser>
      <div className="lab-stage cl-stage">
        <div className="cl-overlay-scene">
          <div className="cl-mock-page"><strong>Halaman contoh</strong><p>Konten utama tetap terlihat di belakang panel.</p><span/><span/></div>
          {open && side === "a" && (
            <div className="cl-backdrop">
              <div className="cl-modal" role="dialog" aria-modal="true" aria-label="Dialog konfirmasi">
                <strong>Konfirmasi hapus</strong>
                <p>Modal berada di tengah dan memblokir interaksi latar belakang.</p>
                <button type="button" className="primary-button" onClick={() => setOpen(false)}>Tutup</button>
              </div>
            </div>
          )}
          {open && side === "b" && (
            <div className="cl-drawer-layer">
              <div className="cl-drawer" role="dialog" aria-label="Panel filter">
                <strong>Filter</strong>
                <p>Panel samping untuk filter atau navigasi.</p>
                <button type="button" className="primary-button" onClick={() => setOpen(false)}>Tutup</button>
              </div>
            </div>
          )}
        </div>
      </div>
      <LabStatus>
        {side === "a"
          ? open ? "Modal: dialog tampil di tengah dengan backdrop; latar belakang seharusnya tidak dapat berinteraksi." : "Modal tertutup. Klik Buka modal untuk menampilkan dialog."
          : open ? "Drawer: panel muncul dari sisi kanan; sebagian halaman masih terlihat." : "Drawer tertutup. Klik Buka drawer untuk menampilkan panel samping."}
      </LabStatus>
    </LabShell>
  );
}

export function ToastBannerLab({ pair }: { pair: Pair }) {
  const [side, setSide] = useState<"a" | "b">("a");
  const [toast, setToast] = useState(false);
  const [banner, setBanner] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function clearTimer() { if (timer.current) clearTimeout(timer.current); timer.current = null; }
  useEffect(() => clearTimer, []);
  function choose(next: "a" | "b") { clearTimer(); setSide(next); setToast(false); setBanner(false); }
  function reset() { clearTimer(); setSide("a"); setToast(false); setBanner(false); }
  function save() {
    if (side === "a") {
      clearTimer();
      setToast(true);
      timer.current = setTimeout(() => { setToast(false); timer.current = null; }, 1500);
    } else {
      setBanner(true);
    }
  }

  return (
    <LabShell
      chip="Notifikasi"
      instruction="Klik Simpan perubahan. Toast muncul mengambang dan hilang otomatis setelah 1,5 detik; Banner tampil di dalam halaman dan tetap ada sampai ditutup."
      onReset={reset}
      note="Toast untuk umpan balik singkat; Banner untuk pesan yang perlu dibaca atau ditindaklanjuti."
    >
      <SideChooser pair={pair} side={side} onChange={choose}>
        <button type="button" className="primary-button" onClick={save}>Simpan perubahan</button>
      </SideChooser>
      <div className="lab-stage cl-stage">
        <div className="cl-feedback-scene">
          {side === "b" && banner && (
            <div className="cl-banner" role="alert">
              <div><strong>Koneksi terputus.</strong><span>Perubahan tersimpan lokal dan menunggu sinkronisasi.</span></div>
              <button type="button" className="secondary-button compact" onClick={() => setBanner(false)}>Tutup banner</button>
            </div>
          )}
          <div className="cl-mock-page"><strong>Editor profil</strong><p>Perubahan tersimpan di draf lokal.</p><span/><span/></div>
          {side === "a" && toast && (
            <div className="cl-toast" role="status">
              <span>✓ Perubahan tersimpan</span>
              <button type="button" className="icon-button" aria-label="Tutup toast" onClick={() => { clearTimer(); setToast(false); }}>×</button>
            </div>
          )}
        </div>
      </div>
      <LabStatus>
        {side === "a"
          ? toast ? "Toast: notifikasi mengambang muncul dan akan hilang otomatis dalam 1,5 detik." : "Toast belum muncul. Klik Simpan perubahan untuk memunculkannya."
          : banner ? "Banner: pesan tetap berada di dalam alur halaman sampai ditutup atau masalah selesai." : "Banner belum tampil. Klik Simpan perubahan untuk menampilkannya."}
      </LabStatus>
    </LabShell>
  );
}

export function SingleMultiSelectLab({ pair }: { pair: Pair }) {
  const options = ["UI", "UX", "Motion", "Programming"];
  const [side, setSide] = useState<"a" | "b">("a");
  const [single, setSingle] = useState("UI");
  const [multi, setMulti] = useState<string[]>(["UI"]);

  function choose(next: "a" | "b") { setSide(next); setSingle("UI"); setMulti(["UI"]); }
  function reset() { setSide("a"); setSingle("UI"); setMulti(["UI"]); }
  function toggle(option: string) { setMulti(list => list.includes(option) ? list.filter(item => item !== option) : [...list, option]); }

  return (
    <LabShell
      chip="Satu vs banyak pilihan"
      instruction="Single Select hanya menyimpan satu nilai dan mengganti pilihan sebelumnya. Multi Select mengizinkan beberapa nilai aktif bersamaan."
      onReset={reset}
      note="Pada form, single select setara radio group; multi select biasanya berupa checkbox atau listbox dengan aria-multiselectable."
    >
      <SideChooser pair={pair} side={side} onChange={choose} />
      <div className="lab-stage cl-stage">
        {side === "a" ? (
          <label className="cl-field">Pilih satu disiplin
            <select aria-label="Pilih satu disiplin" value={single} onChange={e => setSingle(e.target.value)}>
              {options.map(option => <option key={option}>{option}</option>)}
            </select>
          </label>
        ) : (
          <fieldset className="cl-check-group">
            <legend>Pilih beberapa disiplin</legend>
            {options.map(option => (
              <label key={option}><input type="checkbox" checked={multi.includes(option)} onChange={() => toggle(option)} aria-label={`Pilih ${option}`}/>{option}</label>
            ))}
          </fieldset>
        )}
      </div>
      <LabStatus>
        {side === "a"
          ? `Single Select: hanya 1 nilai dipilih: ${single}. Memilih opsi lain akan menggantikannya.`
          : `Multi Select: ${multi.length} nilai dipilih: ${multi.join(", ") || "tidak ada"}.`}
      </LabStatus>
    </LabShell>
  );
}

export function ContextMenuLab({ pair }: { pair: Pair }) {
  const actions = ["Salin", "Duplikat", "Hapus"];
  const [side, setSide] = useState<"a" | "b">("a");
  const [menu, setMenu] = useState(false);
  const [action, setAction] = useState("");

  function choose(next: "a" | "b") { setSide(next); setMenu(false); setAction(""); }
  function reset() { setSide("a"); setMenu(false); setAction(""); }

  return (
    <LabShell
      chip="Menu kontekstual"
      instruction="Context Menu dibuka dengan klik kanan di area target dan muncul di posisi pointer. Dropdown Menu dibuka dari tombol terlihat sehingga bisa diakses keyboard."
      onReset={reset}
      note="Aksi penting tidak boleh hanya tersedia lewat context menu karena pengguna sentuh dan keyboard tidak dapat mengandalkannya."
    >
      <SideChooser pair={pair} side={side} onChange={choose} />
      <div className="lab-stage cl-stage">
        {side === "a" ? (
          <div
            className="cl-context-area"
            onContextMenu={event => { event.preventDefault(); setMenu(true); }}
          >
            Klik kanan di area ini
            {menu && (
              <div className="cl-context-menu" role="menu" aria-label="Menu konteks">
                {actions.map(item => <button key={item} type="button" role="menuitem" onClick={() => { setMenu(false); setAction(item); }}>{item}</button>)}
              </div>
            )}
            {action && <p className="cl-action-note">Aksi dipilih: <b>{action}</b></p>}
          </div>
        ) : (
          <div className="cl-context-toolbar">
            <div className="cl-toolbar-card">Kartu istilah</div>
            <button type="button" className="secondary-button" aria-haspopup="menu" aria-expanded={menu} aria-label="Buka menu opsi" onClick={() => setMenu(value => !value)}>⋯ Opsi</button>
            {menu && (
              <div className="cl-dropdown-menu" role="menu" aria-label="Menu opsi">
                {actions.map(item => <button key={item} type="button" role="menuitem" onClick={() => { setMenu(false); setAction(item); }}>{item}</button>)}
              </div>
            )}
            {action && <p className="cl-action-note">Aksi dipilih: <b>{action}</b></p>}
          </div>
        )}
      </div>
      <LabStatus>
        {side === "a"
          ? action ? `Context Menu: aksi "${action}" dipilih dari menu klik kanan.` : "Context Menu: klik kanan area untuk membuka menu di posisi pointer."
          : action ? `Dropdown Menu: aksi "${action}" dipilih dari menu tombol Opsi.` : "Dropdown Menu: klik tombol Opsi untuk membuka menu aksi yang bisa diakses keyboard."}
      </LabStatus>
    </LabShell>
  );
}

export function CheckboxToggleLab({ pair }: { pair: Pair }) {
  const channels = ["Email", "SMS", "Push"];
  const [side, setSide] = useState<"a" | "b">("a");
  const [checks, setChecks] = useState<string[]>(["Email", "SMS"]);
  const [toggleOn, setToggleOn] = useState(true);

  function choose(next: "a" | "b") { setSide(next); setChecks(["Email", "SMS"]); setToggleOn(true); }
  function reset() { setSide("a"); setChecks(["Email", "SMS"]); setToggleOn(true); }
  function toggleCheck(option: string) { setChecks(list => list.includes(option) ? list.filter(item => item !== option) : [...list, option]); }

  return (
    <LabShell
      chip="Kontrol pilihan"
      instruction="Checkbox memilih beberapa opsi independen yang bisa dicentang bersamaan. Toggle Switch langsung mengubah satu pengaturan on/off."
      onReset={reset}
      note="Checkbox biasanya disimpan bersama form sampai tombol Simpan; switch langsung menerapkan perubahan."
    >
      <SideChooser pair={pair} side={side} onChange={choose} />
      <div className="lab-stage cl-stage">
        {side === "a" ? (
          <fieldset className="cl-check-group">
            <legend>Saluran notifikasi</legend>
            {channels.map(option => (
              <label key={option}><input type="checkbox" checked={checks.includes(option)} onChange={() => toggleCheck(option)} aria-label={`Notifikasi ${option}`}/>{option}</label>
            ))}
          </fieldset>
        ) : (
          <div className="cl-switch-row">
            <span id="cl-switch-label">Notifikasi push</span>
            <button type="button" role="switch" aria-checked={toggleOn} aria-labelledby="cl-switch-label" className={`cl-switch ${toggleOn ? "is-on" : ""}`} onClick={() => setToggleOn(value => !value)}><span/></button>
          </div>
        )}
      </div>
      <LabStatus>
        {side === "a"
          ? `Checkbox: ${checks.length} dari ${channels.length} saluran dipilih (${checks.join(", ") || "tidak ada"}); beberapa pilihan bisa aktif bersamaan.`
          : `Toggle Switch: pengaturan Notifikasi push langsung ${toggleOn ? "ON" : "OFF"} saat diklik.`}
      </LabStatus>
    </LabShell>
  );
}

export function PaginationInfiniteLab({ pair }: { pair: Pair }) {
  const items = Array.from({ length: 12 }, (_, index) => `Istilah ${index + 1}`);
  const [side, setSide] = useState<"a" | "b">("a");
  const [page, setPage] = useState(1);
  const [visibleCount, setVisibleCount] = useState(4);
  const pageSize = 4;
  const totalPages = Math.ceil(items.length / pageSize);

  function choose(next: "a" | "b") { setSide(next); setPage(1); setVisibleCount(4); }
  function reset() { setSide("a"); setPage(1); setVisibleCount(4); }
  const paged = items.slice((page - 1) * pageSize, page * pageSize);

  return (
    <LabShell
      chip="Navigasi daftar"
      instruction="Pagination mengganti isi daftar per halaman bernomor. Infinite Scroll menambahkan item baru di bawah daftar yang sudah tampil tanpa nomor halaman."
      onReset={reset}
      note="Tombol Muat lebih banyak berfungsi sebagai pemicu yang bisa diakses; pada implementasi nyata, pemicu yang sama dipanggil saat scroll mendekati akhir daftar."
    >
      <SideChooser pair={pair} side={side} onChange={choose} />
      <div className="lab-stage cl-stage cl-pagination-stage">
        {side === "a" ? (
          <>
            <div className="cl-paged-list">
              {paged.map(item => <div className="cl-list-item" key={item}>{item}</div>)}
            </div>
            <div className="cl-pager">
              <button type="button" className="secondary-button compact" disabled={page === 1} onClick={() => setPage(value => Math.max(1, value - 1))}>Sebelumnya</button>
              <span>Halaman {page} dari {totalPages}</span>
              <button type="button" className="secondary-button compact" disabled={page === totalPages} onClick={() => setPage(value => Math.min(totalPages, value + 1))}>Halaman berikutnya</button>
            </div>
          </>
        ) : (
          <>
            <div className="cl-infinite-list">
              {items.slice(0, visibleCount).map(item => <div className="cl-list-item" key={item}>{item}</div>)}
            </div>
            {visibleCount < items.length ? (
              <button type="button" className="secondary-button" onClick={() => setVisibleCount(count => Math.min(items.length, count + 4))}>Muat lebih banyak</button>
            ) : <span className="cl-end-note">Semua 12 item sudah dimuat.</span>}
          </>
        )}
      </div>
      <LabStatus>
        {side === "a"
          ? `Pagination: halaman ${page} dari ${totalPages}, menampilkan item ${(page - 1) * pageSize + 1}–${page * pageSize} dari 12.`
          : `Infinite Scroll: ${visibleCount} dari 12 item sudah dimuat; item baru ditambahkan di bawah, bukan mengganti halaman.`}
      </LabStatus>
    </LabShell>
  );
}
