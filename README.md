# LexiPair

**Beda istilah, jadi lebih paham.**

LexiPair adalah kamus visual berbahasa Indonesia untuk memahami pasangan istilah teknis dalam UI/UX, pemrograman, animasi, jaringan, dan game development. Setiap pasangan dilengkapi definisi, penggunaan praktis, contoh kode, dan referensi dokumentasi kategori.

Frontend tanpa login, database, API key, atau konfigurasi layanan eksternal. Konten berada di file lokal; bookmark dan tema disimpan di browser.

## Fitur

- **50 pasangan istilah, 7 kategori** dengan tampilan grid/list.
- **Pencarian fuzzy** nama, sinonim/tag, dan definisi Indonesia; pintasan `Ctrl/Cmd + K`.
- Filter kategori, disiplin (Design/Frontend/Backend/Game), serta ketersediaan demo.
- Halaman unik `/terms/[slug]` dengan metadata dan OpenGraph.
- Perbandingan berdampingan: definisi, kapan digunakan, contoh kode, dan istilah terkait.
- **Playground interaktif:** fade, slide, scale, easing, box model, pengurutan, accordion, status kontrol, dan FIFO/LIFO. Tombol reset dan pengaturan kecepatan untuk demo gerak.
- Bookmark lokal, halaman koleksi, ekspor hasil pencarian/koleksi ke Markdown atau JSON.
- PDF melalui **Cetak / Simpan PDF** di menu ekspor (layout cetak katalog), atau cetak halaman detail menggunakan browser.
- Salin kode dan penamaan `camelCase`, `snake_case`, `kebab-case`, serta tautan detail.
- Tema terang/gelap dengan preferensi awal sistem dan penyimpanan lokal.
- Responsif, fokus keyboard, skip link, reduced motion, halaman 404, dan status kosong.

## Menjalankan

Prasyarat: **Node.js 20.9+** dan npm.

```bash
npm install
npm run dev
```

Buka http://localhost:3000.

```bash
npm run build
npm start
```

Pemeriksaan TypeScript: `npm run typecheck` (setelah build pertama agar tipe rute Next.js telah dibuat).

### Uji browser

Dengan server lokal berjalan di terminal lain:

```bash
npx playwright install chromium
npm run test:smoke
```

Smoke test memeriksa 50 halaman detail, metadata, pencarian typo, filter, bookmark dan tema persisten, ekspor JSON, demo, 404, tampilan 375/768/1280px, serta reduced motion. Gunakan `BASE_URL` untuk menguji alamat server lain.

## Teknologi

Next.js 15 App Router, React 19, TypeScript, Fuse.js, Lucide React, dan CSS responsif. Animasi menggunakan CSS serta interaksi React; tidak memerlukan server data. Next.js menghasilkan halaman istilah secara statis pada build.

Font DM Sans dan Manrope dimuat dari Google Fonts dengan fallback font sistem apabila jaringan tidak tersedia.

## Struktur

```text
src/
  app/
    globals.css          Tema, layout, animasi, responsif, cetak
    layout.tsx           Metadata umum dan inisialisasi tema
    page.tsx             Katalog
    not-found.tsx        Halaman 404
    terms/[slug]/page.tsx Halaman statis dan metadata istilah
  components/
    catalog.tsx          Pencarian, filter, katalog, ekspor
    detail.tsx           Perbandingan dan format penamaan
    playground.tsx       Demo interaktif
    shared.tsx           Navigasi, bookmark, copy, download
  lib/data.ts            Dataset 50 istilah dan 7 kategori
```

## Menambah konten

Tambahkan baris pada `rows` di `src/lib/data.ts` sesuai tipe `Row`: kategori, nama A/B, definisi A/B, use case A/B, kode A/B, tag dipisahkan koma, dan jenis demo opsional. Slug, disiplin, dan referensi kategori diturunkan dari data tersebut.

Tambahkan jenis demo pada `DemoType` dan implementasinya pada `playground.tsx` jika perilaku baru diperlukan. Label “Demo interaktif” hanya ditampilkan pada entri yang memiliki implementasi demo.

Contoh kode adalah ilustrasi konsep; sebagian memerlukan variabel, API aplikasi, atau engine yang sesuai. Untuk istilah **Fit / Fill**, Fill dalam katalog merujuk ke pengisian berbasis `cover`, bukan nilai CSS `object-fit: fill` yang dapat meregangkan rasio gambar.

## Penyimpanan lokal

- `lexipair-saved`: array slug bookmark.
- `lexipair-theme`: `light` atau `dark`.

Data hanya tersedia pada browser/perangkat yang sama. Menghapus data situs akan menghapus preferensi dan bookmark. Katalog tetap tersedia tanpa penyimpanan lokal.

## Deployment

Impor repository ini ke Vercel, gunakan preset **Next.js**, lalu deploy. Tidak memerlukan environment variable. Untuk hosting Node.js, jalankan `npm run build` diikuti `npm start`; port bawaan 3000.

## Ruang lingkup

Mengacu pada `prd_sistem_basis_pengetahuan_istilah_teknis_ui.md`, dengan penyesuaian: frontend tanpa login dan Supabase. CMS admin, sinkronisasi akun, dan formulir kontribusi tidak disertakan sesuai fokus aplikasi referensi. Konten dikelola lewat repository.

Repository: https://github.com/SurrrrYA/LexiPair
