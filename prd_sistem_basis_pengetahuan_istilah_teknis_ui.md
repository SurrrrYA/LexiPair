# Product Requirements Document (PRD)
## Sistem Basis Pengetahuan Pasangan Istilah Teknis, UI/UX, Animasi & Game Dev

**Versi Dokumen:** 1.0.0  
**Status:** Draft / Siap untuk Pengembangan  
**Bahasa Utama:** Bahasa Indonesia (dengan istilah teknis Bahasa Inggris)  

---

## 1. Ringkasan Eksekutif (Executive Summary)
**LexiPair** (nama tentatif) adalah sebuah platform basis pengetahuan (*knowledge base*) dan kamus interaktif berbasis web yang didedikasikan untuk mendokumentasikan, menjelaskan, dan mendemonstrasikan **pasangan istilah teknis berlawanan/komplementer** (seperti *Ascending vs. Descending*, *Fade In vs. Fade Out*, *FIFO vs. LIFO*, dll.) yang umum digunakan dalam pengembangan web, desain UI/UX, animasi/motion, keamanan data, hingga pengembangan gim (*game dev*).

Sistem ini tidak hanya menyajikan definisi tekstual, tetapi juga dilengkapi dengan **visualisasi interaktif (playground)** sehingga pengguna dapat langsung melihat perbedaan perilaku kedua istilah secara *real-time*.

---

## 2. Latar Belakang & Masalah
* **Fragmentasi Referensi:** Istilah teknis sering tersebar di berbagai dokumentasi (MDN, CSS Tricks, Unity Docs, dll.) dan tidak dikelompokkan sebagai pasangan antonim yang memudahkan pemahaman komparatif.
* **Kurangnya Konteks Visual:** Bagi pemula (desainer UI maupun *developer* junior), membaca perbedaan antara *Ease In* vs. *Ease Out* atau *Fit* vs. *Fill* jauh lebih sulit tanpa melihat simulasi langsung.
* **Inkonsistensi Penamaan Tim:** Tim produk sering bingung memilih istilah yang tepat untuk label UI, status *database*, atau dokumentasi API (misal: perbedaan penggunaan *Delete* vs. *Remove*, atau *Soft Delete* vs. *Hard Delete*).

---

## 3. Tujuan Produk & Metrik Keberhasilan (Goals & KPIs)
### Tujuan Utama
1. Menyediakan satu sumber kebenaran (*single source of truth*) untuk pasangan istilah teknis lintas disiplin.
2. Mempercepat pemahaman konsep teknis melalui perbandingan visual berdampingan (*side-by-side*).
3. Memudahkan tim mencari referensi istilah yang tepat untuk penamaan fitur, kode, dan desain.

### Metrik Keberhasilan (KPIs)
* **Search Success Rate:** > 85% pencarian menghasilkan klik pada kartu istilah yang relevan.
* **Interactive Engagement:** > 60% pengunjung mencoba *toggle* atau *mini-playground* pada halaman detail istilah.
* **Kontribusi / Bookmark:** Rata-rata pengguna menyimpan minimal 3 istilah ke dalam koleksi pribadi (*cheatsheet*) mereka.

---

## 4. Target Pengguna (User Personas)
1. **Frontend Developer & Web Dev:** Mencari referensi cepat untuk CSS, React, interaksi DOM, dan animasi (*Ease In-Out*, *Debounce vs. Throttle*, *Mount vs. Unmount*).
2. **UI/UX Designer:** Memastikan konsistensi istilah komponen, *layout*, dan *micro-interaction* (*Expand vs. Collapse*, *Padding vs. Margin*, *Skeleton vs. Spinner*).
3. **Backend Developer & System Architect:** Mencari pola logika, struktur data, dan alur keamanan (*FIFO vs. LIFO*, *Sync vs. Async*, *Encrypt vs. Decrypt*).
4. **Game Developer & Motion Designer:** Memahami istilah fisika interaktif, *hitbox*, dan *keyframe* (*Spawn vs. Despawn*, *Tween vs. Keyframe*, *Hitbox vs. Hurtbox*).
5. **Pelajar / Mahasiswa IT:** Menggunakan sistem sebagai kamus visual untuk belajar istilah industri.

---

## 5. Ruang Lingkup Fitur (Feature Scope)

### 5.1. Fase 1: MVP (Minimum Viable Product)
* **Direktori & Kategorisasi Istilah:**
  Pengelompokan berdasarkan 7 kategori utama:
  1. Animasi, Transisi & Efek (*Motion & VFX*)
  2. Urutan, Posisi & Tata Letak (*UI/UX & Geometry*)
  3. Interaksi & Status Komponen (*UI State*)
  4. Logika, Data & Pemrograman (*Web Dev & Backend*)
  5. Transfer Data, Jaringan & Keamanan
  6. *Game Dev* & Fisika Interaktif
  7. Relasi, Filter & Pola Umum
* **Pencarian Cepat (Instant Search):**
  Mendukung pencarian berdasarkan nama istilah (A atau B), sinonim, tag, maupun kata kunci dalam Bahasa Indonesia. Pintasan keyboard `Cmd + K` / `Ctrl + K`.
* **Halaman Detail Perbandingan (Side-by-Side Comparison):**
  * Definisi ringkas A vs. B.
  * Kapan harus menggunakan A dan kapan menggunakan B (*Use Cases*).
  * Contoh potongan kode (*code snippet* jika relevan, misal CSS/JS/SQL).
  * **Interactive Demo Toggle:** Tombol untuk mencoba langsung perilaku (contoh: klik untuk memutar animasi *Fade In/Out*, *Slide In/Out*, atau *Bounce vs. Spring*).
* **Sistem Filter Multi-Kriteria:**
  Filter berdasarkan Kategori, Disiplin Ilmu (Design, FE, BE, Game), dan ketersediaan *Interactive Demo*.

### 5.2. Fase 2: Enhancement & Kolaborasi
* **Fitur Bookmark / Custom Cheatsheet:** Pengguna dapat menyimpan daftar pasangan istilah favorit untuk proyek tertentu dan mengekspornya ke `.md` atau PDF.
* **Kontribusi Komunitas (Suggest a Pair):** Formulir bagi pengguna untuk mengusulkan pasangan istilah baru atau memperbaiki definisi (dengan alur *Approve/Reject* oleh Admin).
* **Copy Terminology Button:** Tombol sekali klik untuk menyalin penamaan istilah yang konsisten (misal format `camelCase`, `snake_case`, atau `kebab-case`).
* **Mode Gelap/Terang (Light vs. Dark Mode):** Sekaligus menjadi *live demo* dari istilah itu sendiri.

---

## 6. Kebutuhan Fungsional & Alur Pengguna (Functional Requirements)

| ID | Fitur | Deskripsi | Prioritas |
| :--- | :--- | :--- | :--- |
| FR-01 | Katalog Utama | Menampilkan daftar pasangan istilah dalam bentuk *Grid Card* yang dapat diganti ke tampilan *List*. | High (P0) |
| FR-02 | Pencarian Fuzzy | Mencari istilah dengan toleransi salah ketik (*typo*) secara instan di sisi klien/server. | High (P0) |
| FR-03 | Detail Istilah | Menampilkan penjelasan komparatif, contoh kode, dan tautan ke pasangan istilah terkait (*Related Pairs*). | High (P0) |
| FR-04 | Live Playground | Widget interaktif (CSS/Canvas/JS) untuk mendemonstrasikan istilah kategori Animasi & UI State. | High (P0) |
| FR-05 | CMS Admin | Panel untuk menambah, mengedit, mengarsipkan, dan menerbitkan (*Publish/Draft*) entri istilah. | Medium (P1) |
| FR-06 | Export Cheatsheet | Mengunduh daftar istilah terfilter atau yang di-bookmark dalam format Markdown (`.md`) atau JSON. | Low (P2) |

---

## 7. Arsitektur Data (Database Schema)

Berikut rancangan struktur data inti menggunakan pendekatan relasional (PostgreSQL) atau dokumen (JSON/MongoDB):

### Entitas: `term_pairs`
```json
{
  "id": "uuid-v4",
  "slug": "ascending-vs-descending",
  "category_id": "cat-sorting-ui",
  "term_a": {
    "name": "Ascending",
    "short_def": "Urut dari nilai kecil ke besar (A-Z, 0-9).",
    "code_example": "ORDER BY created_at ASC;"
  },
  "term_b": {
    "name": "Descending",
    "short_def": "Urut dari nilai besar ke kecil (Z-A, 9-0).",
    "code_example": "ORDER BY created_at DESC;"
  },
  "has_interactive_demo": true,
  "demo_component_type": "sorting_list_demo",
  "tags": ["sorting", "database", "excel", "sql", "ui"],
  "use_cases": "Gunakan Ascending untuk indeks abjad; gunakan Descending untuk daftar berita terbaru atau riwayat transaksi.",
  "status": "published",
  "created_at": "2026-12-17T08:00:00Z",
  "updated_at": "2026-12-17T08:00:00Z"
}
```

### Entitas: `categories`
* `id` (PK)
* `name` (contoh: "Animasi, Transisi & Efek")
* `slug` (contoh: "motion-vfx")
* `description` (Teks deskripsi singkat kategori)
* `icon_name` (Referensi ikon UI)

---

## 8. Kebutuhan Non-Fungsional (Non-Functional Requirements)
* **Performa:** Waktu muat halaman awal (*First Contentful Paint*) < 1.2 detik. Pencarian instan harus merespons < 100ms.
* **Responsivitas:** Tampilan optimal di layar Desktop (1280px+), Tablet, dan Mobile (375px+).
* **Aksesibilitas (a11y):** Mendukung navigasi keyboard penuh, kontras warna minimal rasio WCAG AA (4.5:1), dan mendukung preferensi `prefers-reduced-motion` untuk demo animasi.
* **SEO Friendly:** Setiap pasangan istilah memiliki URL statis/unik (contoh: `/terms/fade-in-vs-fade-out`) dengan *meta tags* OpenGraph otomatis.

---

## 9. Rekomendasi Tech Stack
* **Frontend Framework:** Next.js (App Router) atau Astro (untuk performa statis yang sangat cepat & ramah SEO).
* **Styling & Animasi:** Tailwind CSS + Framer Motion (sangat cocok untuk membangun *live demo* animasi seperti *Ease In-Out*, *Spring*, *Morph*, dll.).
* **Search Engine:** Fuse.js (client-side untuk skala < 1.000 istilah) atau Meilisearch / Typesense (skala besar).
* **Backend & Database:** Supabase (PostgreSQL + Auth untuk panel admin & bookmark).
* **Konten:** MDX (Markdown + React Components) agar setiap artikel istilah bisa langsung menyematkan komponen demo interaktif.

---

## 10. Roadmap Pengembangan (Estimasi 8 Minggu)
* **Minggu 1–2 (Desain & Riset Konten):** Finalisasi *wireframe* UI, kurasi 50 pasangan istilah pertama beserta skrip demonya.
* **Minggu 3–4 (Pengembangan Core MVP):** Setup proyek Next.js/MDX, integrasi *Global Search* (`Cmd + K`), dan halaman Katalog + Detail.
* **Minggu 5–6 (Pembuatan Interactive Demos):** Membangun komponen visual interaktif untuk kategori Animasi, UI Layout, dan UI State.
* **Minggu 7 (Testing & Polish):** Pengujian responsivitas, aksesibilitas (`prefers-reduced-motion`), dan optimasi SEO.
* **Minggu 8 (Rilis Publik):** Peluncuran MVP v1.0 dan pengumpulan umpan balik pengguna awal.