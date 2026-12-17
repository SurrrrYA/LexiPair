const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const base = process.env.BASE_URL || "http://localhost:3000";

(async () => {
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1050 } });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });

    await page.goto(base);
    assert.equal(await page.locator(".term-card").count(), 203);
    assert.equal(await page.locator(".category-button").count(), 17);
    assert.match(await page.locator(".hero-stats").innerText(), /203\s+pasangan istilah/);
    assert.match(await page.locator(".hero-stats").innerText(), /16\s+kategori/);
    const paths = await page.locator(".card-main").evaluateAll(links => links.map(link => link.getAttribute("href")));
    assert.equal(paths.length, 203);
    assert.equal(new Set(paths).size, 203);

    const button = (name) => page.getByRole("button", { name, exact: true });
    const status = () => page.locator(".lab-status").innerText();
    const slider = (name, value) => page.getByRole("slider", { name, exact: true }).fill(String(value));
    const text = (selector) => page.locator(selector).first().innerText();
    const style = (selector, property) => page.locator(selector).first().evaluate((el, prop) => getComputedStyle(el).getPropertyValue(prop), property);

    const cases = {
      "transition-vs-animation": async () => {
        await button("Ubah state").click();
        assert.equal(await page.locator(".fx-box.is-active").count(), 1);
        await button("Animation").click();
        await button("Putar animasi").click();
        assert.equal(await page.locator(".fx-anim-run").count(), 1);
        assert.match(await status(), /keyframe/);
      },
      "duration-vs-delay": async () => {
        await slider("Durasi (ms)", 1000);
        assert.match(await status(), /1000 ms/);
        await button("Putar").click();
        assert.equal(await page.locator(".fx-duration-dot").evaluate(el => el.style.animationDuration), "1000ms");
        await button("Delay").click();
        await slider("Delay (ms)", 400);
        assert.match(await status(), /Delay 400 ms/);
        await button("Putar").click();
        assert.equal(await page.locator(".fx-duration-dot").evaluate(el => el.style.animationDelay), "400ms");
      },
      "normal-vs-alternate": async () => {
        await button("Putar").click();
        assert.equal(await style(".fx-alt-dot", "animation-direction"), "normal");
        await button("Alternate").click();
        await button("Putar").click();
        assert.equal(await style(".fx-alt-dot", "animation-direction"), "alternate");
        await slider("Iterasi", 3);
        await button("Putar").click();
        assert.equal(await style(".fx-alt-dot", "animation-iteration-count"), "3");
      },
      "cubic-bezier-vs-steps": async () => {
        await button("Putar").click();
        assert.match(await style(".fx-bezier-dot", "animation-timing-function"), /cubic-bezier/);
        await button("Steps").click();
        await slider("Jumlah langkah", 3);
        await button("Putar").click();
        assert.match(await style(".fx-bezier-dot", "animation-timing-function"), /steps\(3/);
        assert.match(await status(), /3 langkah/);
      },
      "transform-vs-top-left": async () => {
        await button("Putar").click();
        assert.match(await style(".fx-perf-dot", "transform"), /matrix/);
        assert.equal(await style(".fx-perf-dot", "left"), "12px");
        await button("Top/Left").click();
        await button("Putar").click();
        assert.equal(await page.locator(".fx-perf-dot").evaluate(el => el.style.left), "150px");
        assert.match(await status(), /Top\/Left/);
      },
      "opacity-vs-visibility": async () => {
        await button("Sembunyikan").click();
        await page.locator(".fx-target").click();
        assert.match(await text(".fx-target"), /1 klik/);
        assert.match(await status(), /masih menempati layout/);
        await button("Visibility").click();
        await button("Sembunyikan").click();
        assert.equal(await style(".fx-target", "visibility"), "hidden");
        assert.match(await status(), /mematikan klik/);
      },
      "blur-vs-backdrop-blur": async () => {
        assert.match(await style(".fx-blur-card", "filter"), /blur\(6px\)/);
        await button("Backdrop Blur").click();
        await slider("Kekuatan blur", 8);
        assert.match(await style(".fx-blur-card", "backdrop-filter"), /blur\(8px\)/);
        assert.equal(await style(".fx-blur-card", "filter"), "none");
        assert.match(await status(), /teks kartu tetap tajam/);
      },
      "crossfade-vs-morph": async () => {
        await button("Ganti bentuk").click();
        assert.equal(await page.locator(".fx-cross-shape").nth(1).evaluate(el => el.style.opacity), "1");
        await button("Morph").click();
        await button("Ganti bentuk").click();
        assert.equal(await page.locator(".fx-morph-shape").evaluate(el => el.style.borderRadius), "16%");
        assert.match(await status(), /Morph/);
      },
      "ripple-vs-pulse": async () => {
        await button("Picu ripple").click();
        assert.equal(await page.locator(".fx-ripple-wave").count(), 1);
        assert.match(await status(), /Ripple/);
        await button("Pulse").click();
        await button("Aktifkan pulse").click();
        assert.equal(await page.locator(".fx-pulse-dot.is-pulsing").count(), 1);
        assert.equal(await style(".fx-pulse-dot", "animation-name"), "fx-pulse");
        assert.match(await status(), /denyut berulang/);
      },
      "stagger-vs-simultaneous": async () => {
        await button("Jalankan animasi").click();
        const delays = await page.locator(".fx-stagger-item").evaluateAll(items => items.map(el => el.style.animationDelay));
        assert.deepEqual(delays, ["0ms", "120ms", "240ms", "360ms", "480ms"]);
        await button("Simultaneous").click();
        await button("Jalankan animasi").click();
        const simultaneous = await page.locator(".fx-stagger-item").evaluateAll(items => items.map(el => el.style.animationDelay));
        assert.deepEqual(simultaneous, ["0ms", "0ms", "0ms", "0ms", "0ms"]);
        assert.match(await status(), /Simultaneous/);
      },
      "determinate-progress-vs-indeterminate-progress": async () => {
        await slider("Progres", 75);
        assert.equal(await text(".fx-progress-value"), "75%");
        assert.equal(await page.locator(".fx-progress-fill").evaluate(el => el.style.width), "75%");
        await button("Indeterminate Progress").click();
        await button("Mulai memuat").click();
        assert.equal(await page.locator(".fx-indeterminate-bar.is-loading").count(), 1);
        assert.match(await status(), /tanpa angka persentase/);
      },
      "fill-forwards-vs-fill-backwards": async () => {
        await button("Putar (delay 600ms)").click();
        assert.equal(await style(".fx-fill-box", "animation-fill-mode"), "forwards");
        await button("Fill Backwards").click();
        await button("Putar (delay 600ms)").click();
        assert.equal(await style(".fx-fill-box", "animation-fill-mode"), "backwards");
        assert.match(await status(), /keyframe awal/);
      },
      "load-animation-vs-scroll-reveal": async () => {
        await button("Putar load animation").click();
        assert.equal(await page.locator(".fx-reveal-card.is-loading-anim").count(), 1);
        await button("Scroll Reveal").click();
        await button("Gulir ke item").click();
        assert.equal(await page.locator(".fx-reveal-card.is-revealed").count(), 1);
        assert.match(await status(), /masuk viewport/);
      },
      "parallax-vs-static": async () => {
        await slider("Posisi scroll", 100);
        const bg = await page.locator(".fx-layer-bg").evaluate(el => el.style.transform);
        const front = await page.locator(".fx-layer-front").evaluate(el => el.style.transform);
        assert.match(bg, /-30px/);
        assert.match(front, /-100px/);
        assert.notEqual(bg, front);
        await button("Static").click();
        const bgStatic = await page.locator(".fx-layer-bg").evaluate(el => el.style.transform);
        const frontStatic = await page.locator(".fx-layer-front").evaluate(el => el.style.transform);
        assert.equal(bgStatic, frontStatic);
        assert.match(await status(), /tidak ada perbedaan kedalaman/);
      },
      "shake-vs-bounce": async () => {
        await button("Picu efek").click();
        assert.equal(await style(".fx-feedback-object", "animation-name"), "fx-feedback-shake");
        await button("Bounce").click();
        await button("Picu efek").click();
        assert.equal(await style(".fx-feedback-object", "animation-name"), "fx-feedback-bounce");
        assert.match(await status(), /Bounce/);
      },
      "select-vs-combobox": async () => {
        await page.getByLabel("Pilih kategori select").selectOption("Layout & Geometri");
        assert.match(await status(), /Layout & Geometri/);
        await button("Combobox").click();
        await page.getByRole("combobox", { name: "Cari pilihan combobox" }).fill("log");
        await page.getByRole("option", { name: "Logika & Pemrograman", exact: true }).click();
        assert.match(await status(), /memilih "Logika & Pemrograman"/);
        assert.equal(await page.getByRole("combobox", { name: "Cari pilihan combobox" }).inputValue(), "Logika & Pemrograman");
      },
      "dropdown-menu-vs-select": async () => {
        await button("Buka menu aksi").click();
        await page.getByRole("menuitem", { name: "Arsipkan", exact: true }).click();
        assert.match(await status(), /aksi "Arsipkan" dijalankan/);
        await button("Select").click();
        await button("Buka pilihan kategori").click();
        await page.getByRole("option", { name: "Layout", exact: true }).click();
        assert.match(await status(), /nilai terpilih adalah "Layout"/);
      },
      "popover-vs-tooltip": async () => {
        await button("Info profil").click();
        assert.equal(await page.locator(".cl-popover").count(), 1);
        await button("Ikuti").click();
        assert.match(await text(".cl-popover button"), /Sudah diikuti/);
        assert.match(await status(), /Popover/);
        await button("Tooltip").click();
        const trigger = page.locator(".cl-trigger");
        await trigger.hover();
        assert.equal(await page.getByRole("tooltip").count(), 1);
        await page.mouse.move(5, 5);
        assert.equal(await page.getByRole("tooltip").count(), 0);
      },
      "accordion-vs-tabs": async () => {
        assert.equal(await page.locator(".cl-accordion-item p").count(), 1);
        await page.getByRole("button", { name: /Apakah gratis\?/ }).click();
        assert.equal(await page.locator(".cl-accordion-item p").count(), 2);
        assert.match(await status(), /2 bagian terbuka/);
        await button("Tabs").click();
        await page.getByRole("tab", { name: /Apakah gratis\?/ }).click();
        assert.match(await page.getByRole("tabpanel").innerText(), /Ya\. Semua materi/);
        assert.equal(await page.getByRole("tabpanel").count(), 1);
        assert.match(await status(), /hanya panel "Apakah gratis\?"/);
      },
      "modal-vs-drawer": async () => {
        await button("Buka modal").click();
        assert.equal(await page.getByRole("dialog", { name: "Dialog konfirmasi" }).count(), 1);
        await button("Tutup").click();
        assert.equal(await page.locator(".cl-modal").count(), 0);
        await button("Drawer").click();
        await button("Buka drawer").click();
        assert.equal(await page.getByRole("dialog", { name: "Panel filter" }).count(), 1);
        await button("Tutup").click();
        assert.equal(await page.locator(".cl-drawer").count(), 0);
      },
      "toast-vs-banner": async () => {
        await button("Simpan perubahan").click();
        assert.equal(await page.locator(".cl-toast").count(), 1);
        assert.match(await status(), /hilang otomatis/);
        await button("Tutup toast").click();
        assert.equal(await page.locator(".cl-toast").count(), 0);
        await button("Banner").click();
        await button("Simpan perubahan").click();
        assert.equal(await page.locator(".cl-banner").count(), 1);
        await page.waitForTimeout(1600);
        assert.equal(await page.locator(".cl-banner").count(), 1);
        await button("Tutup banner").click();
        assert.equal(await page.locator(".cl-banner").count(), 0);
      },
      "single-select-vs-multi-select": async () => {
        await page.getByLabel("Pilih satu disiplin", { exact: true }).selectOption("Motion");
        assert.match(await status(), /hanya 1 nilai dipilih: Motion/);
        await button("Multi Select").click();
        await page.getByRole("checkbox", { name: "Pilih UX", exact: true }).check();
        assert.match(await status(), /2 nilai dipilih: UI, UX/);
        await page.getByRole("checkbox", { name: "Pilih Motion", exact: true }).check();
        assert.match(await status(), /3 nilai dipilih: UI, UX, Motion/);
      },
      "context-menu-vs-dropdown-menu": async () => {
        await page.locator(".cl-context-area").click({ button: "right" });
        assert.equal(await page.getByRole("menu", { name: "Menu konteks" }).count(), 1);
        await page.getByRole("menuitem", { name: "Salin", exact: true }).click();
        assert.match(await status(), /Context Menu: aksi "Salin"/);
        await button("Dropdown Menu").click();
        await button("Buka menu opsi").click();
        await page.getByRole("menuitem", { name: "Hapus", exact: true }).click();
        assert.match(await status(), /Dropdown Menu: aksi "Hapus"/);
      },
      "checkbox-vs-toggle-switch": async () => {
        const sms = page.getByRole("checkbox", { name: "Notifikasi SMS", exact: true });
        assert.equal(await sms.isChecked(), true);
        await sms.uncheck();
        assert.match(await status(), /1 dari 3 saluran dipilih \(Email\)/);
        await button("Toggle Switch").click();
        const toggle = page.getByRole("switch", { name: "Notifikasi push" });
        assert.equal(await toggle.getAttribute("aria-checked"), "true");
        await toggle.click();
        assert.equal(await toggle.getAttribute("aria-checked"), "false");
        assert.match(await status(), /langsung OFF/);
      },
      "pagination-vs-infinite-scroll": async () => {
        assert.match(await text(".cl-paged-list .cl-list-item"), /Istilah 1/);
        await button("Halaman berikutnya").click();
        assert.match(await text(".cl-paged-list .cl-list-item"), /Istilah 5/);
        assert.match(await status(), /halaman 2 dari 3/);
        await button("Infinite Scroll").click();
        assert.equal(await page.locator(".cl-infinite-list .cl-list-item").count(), 4);
        await button("Muat lebih banyak").click();
        assert.equal(await page.locator(".cl-infinite-list .cl-list-item").count(), 8);
        assert.match(await status(), /8 dari 12 item sudah dimuat/);
      },
      "map-vs-foreach": async () => {
        await button("Jalankan map").click();
        assert.equal(await text(".fn-return"), "array [2, 4, 6, 8]");
        assert.equal(await text(".fn-result"), "[2,4,6,8]");
        assert.match(await status(), /map: \[1,2,3,4\]/);
        await button("forEach").click();
        await button("Jalankan forEach").click();
        assert.equal(await text(".fn-return"), "undefined");
        assert.equal(await text(".fn-result"), "[2,4,6,8]");
        assert.match(await status(), /efek samping/);
      },
      "slice-vs-splice": async () => {
        await button("Jalankan slice").click();
        assert.match(await text(".fn-array-result"), /Slide/);
        assert.match(await text(".fn-array-original"), /Ease/);
        await button("splice").click();
        await button("Jalankan splice").click();
        assert.equal(await text(".fn-array-result"), '["Slide","Scale"]');
        assert.equal(await text(".fn-array-original"), '["Fade","Ease"]');
        assert.match(await status(), /berubah menjadi \['Fade','Ease'\]/);
      },
      "find-vs-filter": async () => {
        await button("Jalankan find").click();
        assert.match(await text(".fn-result"), /Fade In/);
        assert.doesNotMatch(await text(".fn-result"), /Slide In/);
        await button("filter").click();
        await button("Jalankan filter").click();
        const filtered = await text(".fn-result");
        assert.match(filtered, /Fade In/);
        assert.match(filtered, /Slide In/);
        assert.match(filtered, /FIFO/);
        assert.match(await status(), /array berisi Fade In, Slide In, dan FIFO/);
      },
      "some-vs-every": async () => {
        await button("Jalankan some").click();
        assert.equal(await text(".fn-boolean"), "true");
        await button("every").click();
        await button("Jalankan every").click();
        assert.equal(await text(".fn-boolean"), "true");
        await button("Ubah nilai terakhir jadi 9").click();
        await button("Jalankan every").click();
        assert.equal(await text(".fn-boolean"), "false");
        assert.match(await status(), /9 ganjil/);
      },
      "useeffect-vs-uselayouteffect": async () => {
        await button("Putar urutan").click();
        assert.match(await status(), /Render → Paint → useEffect/);
        await button("useLayoutEffect").click();
        await button("Putar urutan").click();
        assert.match(await status(), /Render → useLayoutEffect → Paint/);
        assert.deepEqual(await page.locator(".fn-step").allTextContents().then(values => values.map(v => v.replace(/^\d/, "").trim())), ["Render", "useLayoutEffect", "Paint"]);
      },
      "usememo-vs-usecallback": async () => {
        await button("Render ulang komponen").click();
        assert.match(await status(), /tanpa menghitung ulang/);
        assert.match(await text(".fn-memo-count"), /1×/);
        await button("Ubah input n").click();
        assert.equal(await text(".fn-memo-value"), "9");
        await button("useCallback").click();
        const before = await text(".fn-callback-ref");
        await button("Render ulang komponen").click();
        assert.equal(await text(".fn-callback-ref"), before);
        await button("Panggil callback").click();
        assert.equal(await text(".fn-callback-value"), "6");
        assert.match(await status(), /menghasilkan 6 tanpa membuat fungsi baru/);
      },
      "let-vs-const": async () => {
        await button("Jalankan count++").click();
        await button("Jalankan count++").click();
        assert.equal(await text(".fn-var-value"), "2");
        assert.match(await status(), /reassign dari 1 menjadi 2/);
        await button("const").click();
        await button("Coba count++").click();
        assert.equal(await text(".fn-var-value"), "0");
        assert.match(await status(), /TypeError: Assignment to constant variable/);
      },
      "loose-equality-vs-strict-equality": async () => {
        await button("Bandingkan").click();
        assert.equal(await text(".fn-equality-result"), "true");
        assert.match(await status(), /Loose ==/);
        await button("===").click();
        await button("Bandingkan").click();
        assert.equal(await text(".fn-equality-result"), "false");
        assert.match(await status(), /Strict ===/);
        await page.getByLabel("Contoh perbandingan").selectOption("3");
        await button("Bandingkan").click();
        assert.equal(await text(".fn-equality-result"), "false");
      },
      "requestanimationframe-vs-setinterval": async () => {
        await button("Putar animasi").click();
        await page.waitForTimeout(360);
        assert.ok(Number(await text(".fn-frame-count")) > 0);
        assert.match(await status(), /requestAnimationFrame/);
        await button("setInterval").click();
        await button("Putar animasi").click();
        await page.waitForTimeout(360);
        assert.ok(Number(await text(".fn-frame-count")) > 0);
        assert.match(await status(), /setInterval/);
      },
      "hashing-vs-encryption": async () => {
        await button("Hash SHA-256").click();
        await page.waitForFunction(() => /^[0-9a-f]{64}$/.test(document.querySelector(".fn-hash-output")?.textContent || ""), null, { timeout: 3000 });
        assert.match(await status(), /Hashing/);
        await button("Encryption").click();
        await button("Enkripsi AES-GCM").click();
        await page.waitForFunction(() => /^[0-9a-f]{20,}$/.test(document.querySelector(".fn-hash-output")?.textContent || ""), null, { timeout: 3000 });
        await button("Dekripsi").click();
        await page.waitForFunction(() => document.querySelector(".fn-decrypted")?.textContent === "rahasia123", null, { timeout: 3000 });
        assert.match(await status(), /berhasil didekripsi/);
      },
      "localstorage-vs-sessionstorage": async () => {
        await page.getByRole("textbox", { name: "Nilai disimpan", exact: true }).fill("Halo LexiPair");
        await button("Simpan nilai").click();
        assert.equal(await text(".fn-storage-current"), "Halo LexiPair");
        await button("Simulasikan tab baru").click();
        assert.equal(await text(".fn-storage-newtab"), "Halo LexiPair");
        await button("sessionStorage").click();
        await page.getByRole("textbox", { name: "Nilai disimpan", exact: true }).fill("Sementara");
        await button("Simpan nilai").click();
        assert.equal(await text(".fn-storage-current"), "Sementara");
        await button("Simulasikan tab baru").click();
        assert.equal(await text(".fn-storage-newtab"), "(kosong)");
        assert.match(await status(), /sessionStorage/);
      },
      "ssr-vs-csr": async () => {
        await button("Muat halaman").click();
        await page.waitForFunction(() => document.querySelector(".fn-ssr-content strong")?.textContent?.includes("Daftar istilah"), null, { timeout: 3000 });
        await page.waitForFunction(() => document.querySelector(".lab-status")?.textContent?.startsWith("Selesai"), null, { timeout: 3000 });
        assert.equal(await page.locator(".fn-ssr-step").count(), 2);
        assert.match(await status(), /HTML lengkap dari server/);
        await button("CSR").click();
        await button("Muat halaman").click();
        await page.waitForFunction(() => document.querySelector(".fn-ssr-content strong")?.textContent?.includes("Daftar istilah"), null, { timeout: 3000 });
        await page.waitForFunction(() => document.querySelector(".lab-status")?.textContent?.startsWith("Selesai"), null, { timeout: 3000 });
        assert.equal(await page.locator(".fn-ssr-step").count(), 3);
        assert.match(await status(), /JavaScript dieksekusi/);
      },
      "401-unauthorized-vs-403-forbidden": async () => {
        await button("Kirim request").click();
        assert.equal(await text(".fn-status-code"), "401 Unauthorized");
        await button("403 Forbidden").click();
        await button("Kirim request").click();
        assert.equal(await text(".fn-status-code"), "403 Forbidden");
        await page.getByLabel("Role pengguna").selectOption("editor");
        await button("Kirim request").click();
        assert.equal(await text(".fn-status-code"), "200 OK");
        assert.match(await status(), /editor boleh menerbitkan/);
      },
      "put-vs-patch": async () => {
        await button("Kirim PUT").click();
        const put = await text(".fn-method-result");
        assert.match(put, /"category": "Layout"/);
        assert.doesNotMatch(put, /Fade In/);
        assert.doesNotMatch(put, /ui/);
        assert.match(await status(), /name dan tags hilang/);
        await button("PATCH").click();
        await button("Kirim PATCH").click();
        const patch = await text(".fn-method-result");
        assert.match(patch, /Fade In/);
        assert.match(patch, /Layout/);
        assert.match(patch, /ui/);
        assert.match(patch, /css/);
        assert.match(await status(), /tags \['ui','css'\] tetap/);
      },
    };

    const caseCount = Object.keys(cases).length;
    assert.equal(caseCount, 39);
    for (const path of paths) {
      const slug = path.replace("/terms/", "");
      await page.goto(base + path);
      assert.equal(await page.locator(".playground").count(), 1, `${slug}: playground`);
      assert.equal(await page.locator(".example-section").count(), 1, `${slug}: example`);
      assert.equal(await page.getByRole("button", { name: "Reset demo", exact: true }).count(), 1, `${slug}: reset`);
      const run = cases[slug];
      if (!run) continue;
      try {
        await run();
      } catch (error) {
        console.error(`FAILED on ${slug}`);
        throw error;
      }
      assert.deepEqual(errors, [], `${slug}: browser errors`);
    }
    console.log(`PASS: 203 routes, 16 categories; ${caseCount} new demo behaviors verified; no browser errors.`);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
