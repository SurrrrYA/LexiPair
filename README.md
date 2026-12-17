# LexiPair

**Beda istilah, jadi lebih paham.**

LexiPair adalah kamus visual berbahasa Indonesia untuk memahami pasangan istilah teknis dalam UI/UX, pemrograman, animasi, jaringan, dan game development. Setiap pasangan dilengkapi definisi, penggunaan praktis, contoh kode, dan referensi dokumentasi kategori.

Frontend tanpa login, database, API key, atau konfigurasi layanan eksternal. Konten berada di file lokal; bookmark dan tema disimpan di browser.

## Fitur

- **50 pasangan istilah, 7 kategori** dengan tampilan grid/list.
- **Pencarian fuzzy** nama, sinonim/tag, dan definisi Indonesia; pintasan `Ctrl/Cmd + K`.
- Filter kategori, disiplin (Design/Frontend/Backend/Game), serta ketersediaan demo.
- Halaman unik `/terms/[slug]` dengan metadata dan OpenGraph.
- **50 contoh kasus lengkap:** ringkasan “Bedanya apa?”, skenario bersama, input, proses A/B, hasil A/B, penjelasan kode, dan catatan kesalahan umum yang spesifik per pasangan.
- **Diagram bertahap untuk seluruh pasangan:** pilih kondisi awal, proses, atau hasil; tombol coba/reset memudahkan perbandingan. Diagram adalah ilustrasi penjelasan, bukan eksekusi kode backend/engine.
- **Playground untuk seluruh 50 pasangan:** setiap istilah punya demo yang bisa dicoba, dengan pilihan sisi A/B, kontrol, hasil yang terlihat, dan tombol reset.
  - **Animasi:** fade in/out, slide in/out, scale up/down, easing, rotate clockwise/counterclockwise, bola memantul (Bounce) vs gerak pegas (Spring), serta slider Tween linear vs tiga titik Keyframe.
  - **Layout:** slider Padding vs Margin, bingkai gambar Fit (contain) vs Fill (cover), posisi Absolute vs Relative, Flex vs Grid dengan pengatur lebar/jumlah kartu, Fixed vs Sticky dengan scroll pratinjau, serta Width vs Max Width.
  - **UI State:** Expand/Collapse, Enabled/Disabled, Show/Hide, Mount/Unmount dengan cleanup, Hover/Focus, Skeleton/Spinner, Light/Dark yang benar-benar mengganti tema, dan Checked/Unchecked.
  - **Pemrograman:** FIFO/LIFO, Sync/Async dengan UI tetap klik saat menunggu, Debounce/Throttle dengan timer nyata, Mutable/Immutable, Shallow/Deep Copy, Client/Server, Push/Pop, Map/Filter, dan Soft/Hard Delete.
  - **Jaringan & keamanan:** Encrypt/Decrypt AES-GCM nyata di browser, Upload/Download, Request/Response HTTP, Authentication/Authorization, Encode/Decode URL, serta Online/Offline dengan antrean perubahan lokal.
  - **Game Dev & fisika:** Spawn/Despawn entitas, Hitbox/Hurtbox, Static/Dynamic, Local/World Space, Collision/Trigger, dan Velocity/Acceleration dengan slider waktu.
  - **Relasi & pola:** Include/Exclude, Union/Intersection, Parent/Child, One to Many/Many to Many, Whitelist/Blacklist, dan Public/Private.
- **Ingat tampilan terakhir:** pencarian, kategori, disiplin, filter demo, urutan, tampilan grid/list, status koleksi, dan parameter URL katalog dipulihkan setelah refresh atau kembali. Posisi scroll disimpan per halaman; preferensi mode fokus, ukuran teks, dan format penamaan juga dipulihkan. Tersedia tautan **“Lanjutkan terakhir dibaca”** untuk membuka istilah terakhir.
- **Debounce/Throttle:** kedua pendekatan menerima event klik yang sama. Timer browser nyata, simulasi 4 klik, dan log eksekusi. Reset membatalkan timer yang tertunda.
- **Encrypt/Decrypt:** demo AES-GCM memakai Web Crypto dengan kunci dan IV acak, input pesan, ciphertext hex, dan hasil dekripsi. Berjalan lokal melalui HTTPS/localhost; tidak mengirim pesan ke server.
- **Mode fokus membaca**, tombol memperbesar teks, navigasi bagian artikel, dan istilah terkait yang dikurasi berdasarkan hubungan konsep lintas kategori. Esc keluar dari mode fokus dan preferensinya tersimpan.
- Bookmark lokal, halaman koleksi, ekspor hasil pencarian/koleksi ke Markdown atau JSON.
- PDF melalui **Cetak / Simpan PDF** di menu ekspor (layout cetak katalog), atau cetak halaman detail menggunakan browser.
- Salin kode dan penamaan `camelCase`, `snake_case`, `kebab-case`, serta tautan detail.
- **Light/Dark:** Light menjadi tampilan awal; pilihan eksplisit disimpan di browser. Teks, kontrol, kartu, dan contoh dibuat lebih besar dan kontras pada kedua tema.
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

Build produksi disimpan di `.next-production`, sedangkan preview development memakai `.next`, sehingga keduanya dapat berjalan tanpa saling menimpa hasil kompilasi.

Pemeriksaan TypeScript: `npm run typecheck` (setelah build pertama agar tipe rute Next.js telah dibuat).

### Uji browser

Dengan server lokal berjalan di terminal lain:

```bash
npx playwright install chromium
npm run test:smoke
npm run test:learning
npm run test:demos
npm run test:persistence
```

Smoke test memeriksa 50 halaman detail, metadata, pencarian typo, filter, bookmark dan tema persisten, ekspor JSON, demo, 404, tampilan 375/768/1280px, serta reduced motion. Gunakan `BASE_URL` untuk menguji alamat server lain.

Learning test memeriksa seluruh 50 diagram contoh beserta hasil dan tautan terkait, light sebagai default, tema persisten, mode fokus/Esc, pembesaran teks, slider padding/margin, debounce/throttle menggunakan jam browser terkontrol, enkripsi/dekripsi pesan Unicode, reset, dan overflow kedua tema di tiga ukuran layar.

Demos test menjalankan perilaku khas dari seluruh 50 playground: animasi Bounce/Spring, Tween/Keyframe, rotasi, Fit/Fill, Flex/Grid, Fixed/Sticky, slider ukuran, lifecycle, hover/focus, loading state, tema, timer async/online, salinan objek, stack, filter/map, delete, transfer, HTTP, auth, encode, game arena, himpunan, relasi, akses, dan enkapsulasi.

Persistence test mengubah semua kontrol katalog lalu memeriksa pemulihan filter, pencarian, urutan, list view, URL, dan posisi scroll setelah refresh; membuka detail untuk memeriksa pemulihan mode fokus, teks besar, format penamaan, dan scroll; lalu kembali ke katalog untuk memeriksa state, scroll, tautan terakhir dibaca, dan navigasi koleksi. `npm run test:all` menjalankan keempatnya berurutan bila server sudah aktif.

## Teknologi

Next.js 15 App Router, React 19, TypeScript, Fuse.js, Lucide React, dan CSS responsif. Animasi menggunakan CSS serta interaksi React; tidak memerlukan server data. Next.js menghasilkan halaman istilah secara statis pada build.

Font DM Sans dan Manrope dimuat dari Google Fonts dengan fallback font sistem apabila jaringan tidak tersedia.

## Struktur

```text
src/
  app/
    globals.css          Tema, layout, animasi, responsif, cetak
    clarity.css          Palet light/dark, keterbacaan, dan komponen pembelajaran
    labs.css             Gaya seluruh playground, animasi, arena game, dan mobile
    layout.tsx           Metadata umum dan inisialisasi tema
    page.tsx             Katalog
    not-found.tsx        Halaman 404
    terms/[slug]/page.tsx Halaman statis dan metadata istilah
  components/
    catalog.tsx          Pencarian, filter, state persistence, katalog, ekspor
    detail.tsx           Perbandingan, format penamaan, preferensi baca
    playground.tsx       Registry semua demo dan playground dasar
    lab-ui.tsx           Kerangka playground, pemilih sisi, status
    motion-labs.tsx      Bounce/Spring, Tween/Keyframe, rotasi
    layout-labs.tsx      Fit/Fill, posisi, Flex/Grid, sticky, width
    state-labs.tsx       Lifecycle, hover/focus, loading, tema
    programming-labs.tsx Sync/Async, mutable/copy, client/server, stack, transform, delete
    network-labs.tsx     Transfer, HTTP, auth, encode, online/offline
    game-labs.tsx        Spawn, hitbox, fisika, koordinat, collision, kinematics
    pattern-labs.tsx     Filter, himpunan, DOM, relasi, akses, publik/privat
    concept-labs.tsx     Demo timer debounce/throttle dan AES-GCM nyata
    example-walkthrough.tsx Diagram input → proses → hasil A/B
    shared.tsx           Navigasi, bookmark, copy, download
  lib/data.ts            Dataset 50 istilah, kategori, dan mapping demo
  lib/lessons.ts         50 kasus, hasil, penjelasan kode, kesalahan umum, dan relasi
  lib/client-storage.ts  Helper localStorage dan memori posisi scroll
scripts/
  smoke.cjs, learning.cjs, demos.cjs, persistence.cjs  Uji browser Playwright
```

## Menambah konten

Tambahkan baris pada `rows` di `src/lib/data.ts` sesuai tipe `Row`: kategori, nama A/B, definisi A/B, use case A/B, kode A/B, tag dipisahkan koma, dan demo opsional. Slug, disiplin, dan referensi kategori diturunkan dari data tersebut. Mapping `demoByTerm` di file yang sama wajib memiliki entri untuk nama A karena setiap pasangan harus memiliki playground.

Setiap pasangan juga wajib memiliki entri di `src/lib/lessons.ts`, dengan key nama A. Isi ringkasan pembeda, skenario, input, dua hasil, dua penjelasan kode, kesalahan umum, dan tiga nama A yang berkaitan. Hasil contoh harus sesuai input dan kode; jelaskan jika kode membutuhkan fungsi aplikasi atau engine.

Tambahkan jenis demo baru pada `DemoType` dan `demoByTerm`, buat komponennya, lalu daftarkan pada `labs` di `src/components/playground.tsx`. TypeScript akan menolak registry jika ada jenis demo yang belum memiliki komponen. Gunakan `LabShell`, `SideChooser`, dan `LabStatus` dari `lab-ui.tsx` agar gaya, tombol reset, dan aksesibilitas tetap konsisten.

Beberapa demo adalah simulasi yang diberi label jelas (timer async/online, transfer file, game arena, class private). Demo Debounce/Throttle memakai timer browser nyata, Encode/Decode memakai `encodeURIComponent`/`decodeURIComponent`, dan Enkripsi memakai Web Crypto AES-GCM di browser.

Contoh kode adalah ilustrasi konsep; sebagian memerlukan variabel, API aplikasi, atau engine yang sesuai. Untuk istilah **Fit / Fill**, Fill dalam katalog merujuk ke `object-fit: cover`, bukan nilai CSS `object-fit: fill` yang dapat meregangkan rasio gambar.

## Penyimpanan lokal

- `lexipair-saved`: array slug bookmark.
- `lexipair-theme`: `light` atau `dark`.
- `lexipair-catalog-v1`: pencarian, kategori, disiplin, filter demo, mode koleksi, urutan, dan tampilan grid/list. Perubahan juga ditulis ke query URL katalog agar bisa dibagikan.
- `lexipair-reader-prefs`: mode fokus, ukuran teks besar, dan format penamaan.
- `lexipair-scroll:<pathname>`: posisi scroll terakhir tiap halaman.
- `lexipair-last-term`: istilah terakhir yang dibaca untuk tautan “Lanjutkan terakhir dibaca”.

Data hanya tersedia pada browser/perangkat yang sama. Menghapus data situs akan menghapus preferensi, bookmark, dan memori tampilan. Katalog tetap tersedia tanpa penyimpanan lokal.

## Deployment

Impor repository ini ke Vercel, gunakan preset **Next.js**, lalu deploy. Tidak memerlukan environment variable. Untuk hosting Node.js, jalankan `npm run build` diikuti `npm start`; port bawaan 3000.

## Ruang lingkup

Mengacu pada `prd_sistem_basis_pengetahuan_istilah_teknis_ui.md`, dengan penyesuaian: frontend tanpa login dan Supabase. CMS admin, sinkronisasi akun, dan formulir kontribusi tidak disertakan sesuai fokus aplikasi referensi. Konten dikelola lewat repository.

Repository: https://github.com/SurrrrYA/LexiPair
