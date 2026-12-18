# LexiPair

**Beda istilah, jadi lebih paham.**

LexiPair adalah kamus visual berbahasa Indonesia untuk memahami pasangan istilah teknis dalam UI/UX, pemrograman, animasi, jaringan, dan game development. Setiap pasangan dilengkapi definisi, penggunaan praktis, contoh kode, dan referensi dokumentasi kategori.

Frontend tanpa login, database, API key, atau konfigurasi layanan eksternal. Konten berada di file lokal; bookmark dan tema disimpan di browser.

## Fitur

- **203 pasangan istilah, 16 kategori** dengan tampilan grid/list.
- **Pencarian fuzzy** nama, sinonim/tag, dan definisi Indonesia; pintasan `Ctrl/Cmd + K`.
- Filter kategori, disiplin (Design/Frontend/Backend/Game), serta ketersediaan demo.
- Halaman unik `/terms/[slug]` dengan metadata dan OpenGraph.
- **203 contoh kasus lengkap:** ringkasan “Bedanya apa?”, skenario bersama, input, proses A/B, hasil A/B, penjelasan kode, dan catatan kesalahan umum yang spesifik per pasangan.
- **Diagram bertahap untuk seluruh pasangan:** pilih kondisi awal, proses, atau hasil; tombol coba/reset memudahkan perbandingan. Diagram adalah ilustrasi penjelasan, bukan eksekusi kode backend/engine.
- **Playground untuk seluruh 203 pasangan:** setiap istilah punya demo yang bisa dicoba, dengan pilihan sisi A/B, kontrol, hasil yang terlihat, dan tombol reset.
  - **Animasi & Efek:** fade in/out, slide in/out, scale up/down, easing, rotasi, Bounce/Spring, Tween/Keyframe, serta Transition/Animation, Duration/Delay, Normal/Alternate, Cubic Bezier/Steps, Transform/Top-Left, Opacity/Visibility, Blur/Backdrop Blur, Crossfade/Morph, Ripple/Pulse, Stagger/Simultaneous, Determinate/Indeterminate Progress, Fill Forwards/Backwards, Load Animation/Scroll Reveal, Parallax/Static, dan Shake/Bounce.
  - **Komponen UI & Dropdown:** Select/Combobox dengan filter ketik, Dropdown Menu/Select, Popover/Tooltip, Accordion/Tabs, Modal/Drawer, Toast/Banner, Single/Multi Select, Context Menu/Dropdown Menu, Checkbox/Toggle Switch, dan Pagination/Infinite Scroll.
  - **Layout:** slider Padding vs Margin, bingkai gambar Fit (contain) vs Fill (cover), posisi Absolute vs Relative, Flex vs Grid dengan pengatur lebar/jumlah kartu, Fixed vs Sticky dengan scroll pratinjau, serta Width vs Max Width.
  - **UI State:** Expand/Collapse, Enabled/Disabled, Show/Hide, Mount/Unmount dengan cleanup, Hover/Focus, Skeleton/Spinner, Light/Dark yang benar-benar mengganti tema, dan Checked/Unchecked.
  - **Pemrograman & fungsi:** FIFO/LIFO, Sync/Async, Debounce/Throttle, Mutable/Immutable, Shallow/Deep Copy, Client/Server, Push/Pop, Map/Filter, Soft/Hard Delete, ditambah map/forEach, slice/splice, find/filter, some/every, useEffect/useLayoutEffect, useMemo/useCallback, let/const, `==`/`===`, requestAnimationFrame/setInterval, Hashing/Encryption, localStorage/sessionStorage, dan SSR/CSR.
  - **Jaringan & keamanan:** Encrypt/Decrypt AES-GCM nyata di browser, Upload/Download, Request/Response HTTP, Authentication/Authorization, Encode/Decode URL, Online/Offline, 401/403, serta PUT/PATCH.
  - **Game Dev & fisika:** Spawn/Despawn entitas, Hitbox/Hurtbox, Static/Dynamic, Local/World Space, Collision/Trigger, dan Velocity/Acceleration dengan slider waktu.
  - **Relasi & pola:** Include/Exclude, Union/Intersection, Parent/Child, One to Many/Many to Many, Whitelist/Blacklist, Public/Private, Composition/Inheritance, Eager/Lazy, Idempotent/Non-idempotent, SQL/NoSQL, INNER JOIN/LEFT JOIN, Primary Key/Foreign Key, dan Normalization/Denormalization.
  - **Batch lanjutan:** Display None/Visibility Hidden, Content Box/Border Box, Gap/Margin, Rem/Em, Border/Outline, Overflow Hidden/Auto, Active/Selected, Loading/Disabled, Empty State/Skeleton, Error/Warning, Focus/Focus-Visible, null/undefined, Promise.all/Promise.allSettled, useState/useReducer, useRef/useState, Props/State, any/unknown, flatMap/map, type/interface, try/catch/Error Boundary, Cookies/localStorage, JWT/Session, Symmetric/Asymmetric Encryption, CSRF/XSS, GET/POST, TCP/UDP, CORS/CSP, Update/FixedUpdate, Rigidbody/Transform, Kinematic/Dynamic, Raycast/Collider, Perspective/Orthographic, Delta Time/Frame Rate, Radio/Segmented Control, dan Dialog/Alert Dialog.
- **Ingat tampilan terakhir:** pencarian, kategori, disiplin, filter demo, urutan, tampilan grid/list, status koleksi, dan parameter URL katalog dipulihkan setelah refresh atau kembali. Posisi scroll disimpan per halaman; preferensi mode fokus, ukuran teks, dan format penamaan juga dipulihkan. Tersedia tautan **“Lanjutkan terakhir dibaca”** untuk membuka istilah terakhir.
- **Debounce/Throttle:** kedua pendekatan menerima event klik yang sama. Timer browser nyata, simulasi 4 klik, dan log eksekusi. Reset membatalkan timer yang tertunda.
- **Encrypt/Decrypt:** demo AES-GCM memakai Web Crypto dengan kunci dan IV acak, input pesan, ciphertext hex, dan hasil dekripsi. Berjalan lokal melalui HTTPS/localhost; tidak mengirim pesan ke server.
- **Mode fokus membaca**, tombol memperbesar teks, navigasi bagian artikel, dan istilah terkait yang dikurasi berdasarkan hubungan konsep lintas kategori. Esc keluar dari mode fokus dan preferensinya tersimpan.
- Bookmark lokal, halaman koleksi, ekspor hasil pencarian/koleksi ke Markdown atau JSON.
- PDF melalui **Cetak / Simpan PDF** di menu ekspor (layout cetak katalog), atau cetak halaman detail menggunakan browser.
- Salin kode dan penamaan `camelCase`, `snake_case`, `kebab-case`, serta tautan detail.
- **Light/Dark:** Light menjadi tampilan awal; pilihan eksplisit disimpan di browser. Teks, kontrol, kartu, dan contoh dibuat lebih besar dan kontras pada kedua tema.
- **Modul belajar:** kuis per istilah (dengan umpan balik), halaman `/belajar` berisi jalur belajar terurut (Dasar → Menengah → Lanjut), tantangan harian, ujian acak 5 soal per kategori, flashcard dengan **spaced repetition** (jadwal ulang 1/3/7/14/30 hari), review jawaban salah, rekomendasi, rencana 7/30 hari, target harian, dan streak berbasis aktivitas.
- **Catatan pribadi & progres lokal:** status selesai, jadwal flashcard, jawaban salah, dan catatan per istilah tersimpan di localStorage; tersedia **ekspor/impor JSON**, konfirmasi reset, dan catatan pribadi ikut masuk ekspor cheatsheet Markdown.
- **SEO & metadata:** `sitemap.xml` (203 istilah + beranda + `/belajar`), `robots.txt`, canonical URL, OpenGraph/Twitter, dan JSON-LD `DefinedTermSet` per pasangan.
- **Tema biru cerah:** light mode default dengan latar bersih dan aksen biru terang; dark mode memakai aksen biru muda yang nyaman dibaca.
- **Kedalaman materi:** level Dasar/Menengah/Lanjut, estimasi waktu baca, filter level, alias pencarian Bahasa Indonesia, referensi dokumentasi kategori, dan glosarium A–Z.
- **Kategori baru:** Aksesibilitas, Git & Kolaborasi, Testing & Kualitas, Database & API, DevOps & Cloud, AI Dasar, Desain & UX, serta Arsitektur & Web (total 16 kategori, 203 pasangan).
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
npm run test:expanded
npm run test:catalog-extra\r\nnpm run test:learning-hub\r\nnpm run test:persistence
```

Smoke test memeriksa 203 halaman detail, metadata, pencarian typo, filter, bookmark dan tema persisten, ekspor JSON, demo, 404, tampilan 375/768/1280px, serta reduced motion. Gunakan `BASE_URL` untuk menguji alamat server lain.

Learning test memeriksa seluruh 203 diagram contoh beserta hasil dan tautan terkait, light sebagai default, tema persisten, mode fokus/Esc, pembesaran teks, slider padding/margin, debounce/throttle menggunakan jam browser terkontrol, enkripsi/dekripsi pesan Unicode, reset, dan overflow kedua tema di tiga ukuran layar.

Demos test menjalankan perilaku khas 50 playground inti: animasi Bounce/Spring, Tween/Keyframe, rotasi, Fit/Fill, Flex/Grid, Fixed/Sticky, slider ukuran, lifecycle, hover/focus, loading state, tema, timer async/online, salinan objek, stack, filter/map, delete, transfer, HTTP, auth, encode, game arena, himpunan, relasi, akses, dan enkapsulasi.

Expanded test memverifikasi 39 playground baru: Transition/Animation, Duration/Delay, Alternate, Bezier/Steps, performa Transform, Opacity/Visibility, Blur/Backdrop, Crossfade/Morph, Ripple/Pulse, Stagger, Progress, Fill Mode, Scroll Reveal, Parallax, Shake/Bounce, Select/Combobox, Dropdown Menu/Select, Popover/Tooltip, Accordion/Tabs, Modal/Drawer, Toast/Banner, Single/Multi Select, Context Menu, Checkbox/Switch, Pagination/Infinite Scroll, map/forEach, slice/splice, find/filter, some/every, useEffect/useLayoutEffect, useMemo/useCallback, let/const, `==`/`===`, rAF/setInterval, Hashing/Encryption, Web Storage, SSR/CSR, 401/403, dan PUT/PATCH.

Persistence test mengubah semua kontrol katalog lalu memeriksa pemulihan filter, pencarian, urutan, list view, URL, dan posisi scroll setelah refresh; membuka detail untuk memeriksa pemulihan mode fokus, teks besar, format penamaan, dan scroll; lalu kembali ke katalog untuk memeriksa state, scroll, tautan terakhir dibaca, dan navigasi koleksi. `npm run test:all` menjalankan ketujuhnya berurutan bila server sudah aktif.

Catalog-extra test memverifikasi 42 pasangan batch lanjutan: setiap halaman punya playground, sisi A dan B dapat dipilih, tombol aksi demo mengubah status penjelasan pada kedua sisi, dan tidak ada error browser.

## Teknologi

Next.js 15 App Router, React 19, TypeScript, Fuse.js, Lucide React, dan CSS responsif. Animasi menggunakan CSS serta interaksi React; tidak memerlukan server data. Next.js menghasilkan halaman istilah secara statis pada build.

Font DM Sans dan Manrope dimuat dari Google Fonts dengan fallback font sistem apabila jaringan tidak tersedia.

## Struktur

```text
src/
  app/
    globals.css          Tema, layout, animasi, responsif, cetak
    clarity.css          Palet light/dark, keterbacaan, dan komponen pembelajaran
    labs.css             Gaya playground inti, animasi, arena game, dan mobile
    expanded.css         Gaya playground tambahan: efek, komponen UI, fungsi, game
    extra.css            Gaya playground batch lanjutan (layout, state, code, dsb.)
    layout.tsx           Metadata umum, inisialisasi tema, impor CSS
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
    effect-labs.tsx      15 demo efek: Transition sampai Shake/Bounce
    component-labs.tsx   10 demo komponen: Select/Combobox, Modal/Drawer, dll.
    function-labs.tsx    12 demo fungsi + 2 demo jaringan (401/403, PUT/PATCH)
    extra-labs.tsx       Playground 42 pasangan batch lanjutan per kelompok
    example-walkthrough.tsx Diagram input → proses → hasil A/B
    shared.tsx           Navigasi, bookmark, copy, download
  lib/data.ts            Dataset 203 istilah, 16 kategori, dan mapping demo
  lib/lessons.ts         203 kasus, hasil, penjelasan kode, kesalahan umum, dan relasi
  lib/client-storage.ts  Helper localStorage dan memori posisi scroll
scripts/
  smoke.cjs, learning.cjs, demos.cjs, expanded-demos.cjs, catalog-extra.cjs, learning-hub.cjs, persistence.cjs  Uji browser Playwright
```

## Menambah konten

Tambahkan baris pada `rows` di `src/lib/data.ts` sesuai tipe `Row`: kategori, nama A/B, definisi A/B, use case A/B, kode A/B, dan tag dipisahkan koma. Slug, disiplin, dan referensi kategori diturunkan dari data tersebut. Mapping `demoByTerm` di file yang sama wajib memiliki entri untuk nama A karena setiap pasangan harus memiliki playground.

Setiap pasangan juga wajib memiliki entri di `src/lib/lessons.ts`, dengan key nama A. Isi ringkasan pembeda, skenario, input, dua hasil, dua penjelasan kode, kesalahan umum, dan tiga nama A yang berkaitan. Hasil contoh harus sesuai input dan kode; jelaskan jika kode membutuhkan fungsi aplikasi atau engine.

Tambahkan jenis demo baru pada `DemoType` dan `demoByTerm`, buat komponennya, lalu daftarkan pada `labs` di `src/components/playground.tsx`. TypeScript akan menolak registry jika ada jenis demo yang belum memiliki komponen. Gunakan `LabShell`, `SideChooser`, dan `LabStatus` dari `lab-ui.tsx` agar gaya, tombol reset, dan aksesibilitas tetap konsisten.

Beberapa demo adalah simulasi yang diberi label jelas (timer async/online, transfer file, game arena, class private, urutan SSR/CSR). Demo Debounce/Throttle, requestAnimationFrame/setInterval, dan Hashing/Encryption memakai API browser nyata; Select/Combobox dan Context Menu benar-benar interaktif; localStorage/sessionStorage memakai Web Storage asli.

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
