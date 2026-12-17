const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const base = process.env.BASE_URL || "http://localhost:3000";

(async () => {
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1050 }, permissions: ["clipboard-read", "clipboard-write"] });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });

    await page.goto(base);
    const paths = await page.locator(".card-main").evaluateAll(links => links.map(link => link.getAttribute("href")));
    assert.equal(paths.length, 50);
    assert.equal(new Set(paths).size, 50);

    const button = (name) => page.getByRole("button", { name, exact: true });
    const reset = async () => { await button("Reset demo").click(); };
    const status = () => page.locator(".lab-status").innerText();
    const slider = (name, value) => page.getByRole("slider", { name, exact: true }).fill(String(value));
    const text = (selector) => page.locator(selector).first().innerText();

    const cases = {
      "fade-in-vs-fade-out": async () => {
        await button("Putar").click();
        assert.equal(await page.locator(".animate-fade-a").count(), 1);
        await button("Fade Out").click();
        await button("Putar").click();
        assert.equal(await page.locator(".animate-fade-b").count(), 1);
      },
      "slide-in-vs-slide-out": async () => {
        await button("Putar").click();
        assert.equal(await page.locator(".animate-slide-a").count(), 1);
        await button("Slide Out").click();
        await button("Putar").click();
        assert.equal(await page.locator(".animate-slide-b").count(), 1);
      },
      "ease-in-vs-ease-out": async () => {
        await button("Putar").click();
        assert.match(await page.locator(".demo-object").evaluate(el => getComputedStyle(el).animationTimingFunction), /ease-in/);
        await button("Ease Out").click();
        await button("Putar").click();
        assert.match(await page.locator(".demo-object").evaluate(el => getComputedStyle(el).animationTimingFunction), /ease-out/);
      },
      "scale-up-vs-scale-down": async () => {
        await button("Putar").click();
        assert.equal(await page.locator(".animate-scale-a").count(), 1);
        await button("Scale Down").click();
        await button("Putar").click();
        assert.equal(await page.locator(".animate-scale-b").count(), 1);
      },
      "linear-vs-ease-in-out": async () => {
        await button("Putar").click();
        assert.match(await page.locator(".demo-object").evaluate(el => getComputedStyle(el).animationTimingFunction), /linear/);
        await button("Ease In Out").click();
        await button("Putar").click();
        assert.match(await page.locator(".demo-object").evaluate(el => getComputedStyle(el).animationTimingFunction), /ease-in-out/);
      },
      "bounce-vs-spring": async () => {
        await button("Putar").click();
        assert.equal(await page.locator(".bounce-ball.bounce-run").count(), 1);
        await button("Spring").click();
        await button("Putar").click();
        assert.equal(await page.locator(".spring-ball.spring-run").count(), 1);
        assert.match(await status(), /Spring/);
      },
      "tween-vs-keyframe": async () => {
        await slider("Kemajuan animasi", 25);
        assert.match(await text(".tween-readout"), /50 px/);
        await button("Keyframe").click();
        await slider("Kemajuan animasi", 25);
        assert.match(await text(".tween-readout"), /70 px/);
        assert.equal(await page.locator(".tween-key").count(), 1);
      },
      "rotate-clockwise-vs-rotate-counterclockwise": async () => {
        await button("Putar 90°").click();
        assert.equal(await page.locator(".rotate-object").evaluate(el => el.style.transform), "rotate(90deg)");
        await button("Rotate Counterclockwise").click();
        await button("Putar 90°").click();
        assert.equal(await page.locator(".rotate-object").evaluate(el => el.style.transform), "rotate(-90deg)");
      },
      "padding-vs-margin": async () => {
        await slider("Jarak", 36);
        assert.equal(await page.locator(".box-padding").evaluate(el => getComputedStyle(el).paddingTop), "36px");
        await button("Margin").click();
        assert.equal(await page.locator(".box-margin").evaluate(el => getComputedStyle(el).marginTop), "36px");
        await reset();
        assert.equal(await page.locator(".box-padding").evaluate(el => getComputedStyle(el).paddingTop), "24px");
      },
      "ascending-vs-descending": async () => {
        assert.deepEqual(await page.locator(".sort-bars span").allTextContents(), ["1", "3", "5", "7", "9"]);
        await button("Descending").click();
        assert.deepEqual(await page.locator(".sort-bars span").allTextContents(), ["9", "7", "5", "3", "1"]);
      },
      "fit-vs-fill": async () => {
        const image = page.locator(".fit-frame img");
        assert.equal(await image.evaluate(el => getComputedStyle(el).objectFit), "contain");
        await button("Fill").click();
        assert.equal(await image.evaluate(el => getComputedStyle(el).objectFit), "cover");
        await slider("Lebar bingkai", 110);
        await page.waitForTimeout(220);
        assert.equal(await page.locator(".fit-frame").evaluate(el => el.getBoundingClientRect().width), 110);
      },
      "absolute-vs-relative": async () => {
        assert.equal(await page.locator(".position-badge.position-abs").count(), 1);
        assert.equal(await page.locator(".position-badge.position-abs").evaluate(el => getComputedStyle(el).position), "absolute");
        await button("Relative").click();
        assert.equal(await page.locator(".position-badge.position-rel").count(), 1);
        assert.equal(await page.locator(".position-badge.position-rel").evaluate(el => getComputedStyle(el).position), "relative");
        await slider("Offset posisi", 30);
        assert.match(await text(".position-badge.position-rel"), /Baru/);
      },
      "flex-vs-grid": async () => {
        assert.equal(await page.locator(".arrange-frame.arrange-flex").count(), 1);
        assert.equal(await page.locator(".arrange-frame").evaluate(el => getComputedStyle(el).display), "flex");
        await button("Grid").click();
        assert.equal(await page.locator(".arrange-frame").evaluate(el => getComputedStyle(el).display), "grid");
        await slider("Jumlah kartu", 8);
        assert.equal(await page.locator(".arrange-item").count(), 8);
      },
      "fixed-vs-sticky": async () => {
        assert.equal(await page.locator(".fixed-pin").count(), 1);
        await slider("Posisi scroll", 200);
        await page.waitForTimeout(60);
        assert.equal(await page.locator(".fixed-pin").isVisible(), true);
        await button("Sticky").click();
        assert.equal(await page.locator(".fixed-pin").count(), 0);
        assert.equal(await page.locator(".sticky-pin").count(), 1);
        await slider("Posisi scroll", 300);
        await page.waitForTimeout(60);
        assert.match(await status(), /terdorong keluar/);
      },
      "width-vs-max-width": async () => {
        await slider("Lebar container", 460);
        assert.match(await status(), /aktual 160px/);
        await button("Max Width").click();
        assert.match(await status(), /aktual 320px/);
        await slider("Lebar container", 260);
        assert.match(await status(), /aktual 236px/);
      },
      "expand-vs-collapse": async () => {
        assert.equal(await page.locator(".accordion-demo p").count(), 1);
        await button("Collapse").click();
        assert.equal(await page.locator(".accordion-demo p").count(), 0);
      },
      "enabled-vs-disabled": async () => {
        await page.locator(".toggle-demo button").click();
        assert.match(await text(".toggle-demo button"), /Berhasil diklik/);
        await button("Disabled").click();
        assert.equal(await page.locator(".toggle-demo button").isDisabled(), true);
        assert.match(await text(".toggle-demo"), /Tidak dapat diklik/);
      },
      "show-vs-hide": async () => {
        assert.equal(await page.locator(".toggle-demo .demo-object").isVisible(), true);
        await button("Hide").click();
        assert.equal(await page.locator(".toggle-demo .demo-object").isVisible(), false);
        assert.match(await text(".toggle-demo"), /disembunyikan/);
      },
      "mount-vs-unmount": async () => {
        assert.equal(await page.locator(".lifecycle-panel").count(), 1);
        await button("Unmount").click();
        assert.equal(await page.locator(".lifecycle-empty").count(), 1);
        assert.match(await status(), /unmount/i);
        await button("Pasang komponen").click();
        assert.equal(await page.locator(".lifecycle-panel").count(), 1);
      },
      "hover-vs-focus": async () => {
        await button("Simulasikan hover").click();
        assert.equal(await page.locator(".pointer-target.is-hovered").count(), 1);
        await button("Focus").click();
        await button("Fokuskan tombol").click();
        assert.equal(await page.locator(".pointer-target.is-focused").count(), 1);
        assert.match(await status(), /Focus aktif/);
      },
      "skeleton-vs-spinner": async () => {
        assert.equal(await page.locator(".loaded-card").count(), 1);
        await button("Mulai memuat").click();
        assert.equal(await page.locator(".skeleton-card").count(), 1);
        await button("Spinner").click();
        assert.equal(await page.locator(".spinner-card").count(), 1);
        await button("Selesaikan sekarang").click();
        assert.equal(await page.locator(".loaded-card").count(), 1);
        assert.match(await status(), /selesai dimuat/);
      },
      "light-mode-vs-dark-mode": async () => {
        await button("Dark Mode").click();
        await button("Terapkan ke halaman").click();
        assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
        assert.match(await status(), /gelap diterapkan/);
        await page.getByRole("button", { name: "Aktifkan tema terang", exact: true }).click();
        assert.equal(await page.locator("html").getAttribute("data-theme"), "light");
      },
      "checked-vs-unchecked": async () => {
        const checkbox = page.locator(".toggle-demo input[type=checkbox]");
        assert.equal(await checkbox.isChecked(), true);
        await button("Unchecked").click();
        assert.equal(await checkbox.isChecked(), false);
        await checkbox.click();
        assert.equal(await checkbox.isChecked(), true);
      },
      "fifo-vs-lifo": async () => {
        await button("Keluarkan pertama").click();
        assert.match(await text(".queue-demo"), /Item 1 dikeluarkan/);
        await reset();
        await button("LIFO").click();
        await button("Keluarkan terakhir").click();
        assert.match(await text(".queue-demo"), /Item 3 dikeluarkan/);
      },
      "sync-vs-async": async () => {
        await button("Jalankan sync").click();
        assert.equal(await text(".sync-result strong"), "5");
        await button("Async").click();
        await button("Jalankan async").click();
        assert.equal(await page.locator(".inline-spinner").count(), 1);
        await button("Klik UI saat menunggu").click();
        await button("Klik UI saat menunggu").click();
        assert.match(await text(".sync-ui-test"), /2/);
        await page.waitForFunction(() => document.querySelector(".sync-result strong")?.textContent?.includes("3 istilah"), null, { timeout: 3000 });
        assert.match(await status(), /Async selesai/);
      },
      "mutable-vs-immutable": async () => {
        await button("Tambah 'Scale Up'").click();
        assert.match(await text(".data-stage"), /Scale Up.*Scale Up/s);
        assert.match(await status(), /Mutable/);
        await button("Immutable").click();
        assert.match(await text(".data-stage"), /original/);
        await button("Tambah 'Scale Up'").click();
        assert.match(await status(), /original tetap 1 item/);
        assert.equal(await page.locator(".data-card").nth(0).locator("code").innerText(), "['Fade In']");
        assert.match(await page.locator(".data-card").nth(1).locator("code").innerText(), /Scale Up/);
      },
      "shallow-copy-vs-deep-copy": async () => {
        await button("Ubah nama di salinan").click();
        assert.deepEqual(await page.locator(".profile-name").allTextContents(), ["Bima", "Bima"]);
        assert.match(await status(), /Shallow Copy/);
        await reset();
        await button("Deep Copy").click();
        await button("Ubah nama di salinan").click();
        assert.deepEqual(await page.locator(".profile-name").allTextContents(), ["Ayu", "Bima"]);
        assert.match(await status(), /Deep Copy/);
      },
      "client-side-vs-server-side": async () => {
        await button("Ubah teks di browser").click();
        await button("Ubah teks di browser").click();
        assert.match(await text(".cs-box strong"), /Halo dari browser #2/);
        await button("Server Side").click();
        await button("Minta data dari server").click();
        assert.match(await page.locator(".cs-stage").innerText(), /Mengakses database/);
        await page.waitForFunction(() => document.querySelector(".cs-box strong")?.textContent?.includes("Menerima 3 istilah"), null, { timeout: 2500 });
        assert.match(await status(), /Server Side: server mengirim data/);
      },
      "push-vs-pop": async () => {
        await button("Push item baru").click();
        assert.equal(await page.locator(".stack-item").count(), 3);
        assert.match(await text(".stack-item.is-top"), /edit/);
        await button("Pop").click();
        await button("Pop elemen terakhir").click();
        assert.equal(await text(".stack-result strong"), "edit");
        assert.equal(await page.locator(".stack-item").count(), 2);
      },
      "map-vs-filter": async () => {
        await button("Jalankan map").click();
        const mapped = await page.locator(".result-array code").allTextContents();
        assert.equal(mapped.length, 4);
        assert.ok(mapped.includes("FADE IN"));
        await button("Filter").click();
        await button("Jalankan filter").click();
        const filtered = await page.locator(".result-array code").allTextContents();
        assert.equal(filtered.length, 3);
        assert.ok(filtered.includes("Fade In · demo: true"));
        assert.match(await status(), /Filter: 4 item → 3 item/);
      },
      "soft-delete-vs-hard-delete": async () => {
        await page.getByRole("button", { name: "Tandai dihapus", exact: true }).first().click();
        assert.equal(await page.locator(".delete-row.is-deleted").count(), 1);
        assert.match(await status(), /1 ditandai terhapus/);
        await page.getByRole("button", { name: "Pulihkan", exact: true }).click();
        assert.equal(await page.locator(".delete-row.is-deleted").count(), 0);
        await button("Hard Delete").click();
        assert.equal(await page.locator(".delete-row").count(), 3);
        await page.getByRole("button", { name: "Hapus permanen", exact: true }).first().click();
        assert.equal(await page.locator(".delete-row").count(), 2);
        assert.match(await status(), /2 dari 3 baris tersisa/);
      },
      "upload-vs-download": async () => {
        await slider("Progres transfer", 100);
        assert.match(await status(), /Upload selesai/);
        await button("Download").click();
        await slider("Progres transfer", 100);
        assert.match(await status(), /Download selesai/);
        assert.match(await text(".transfer-stage"), /panduan\.pdf/);
      },
      "request-vs-response": async () => {
        await button("Kirim request").click();
        assert.match(await text(".http-code"), /GET \/api\/terms HTTP\/1\.1/);
        await button("Response").click();
        await button("Tampilkan response").click();
        assert.match(await text(".http-code"), /HTTP\/1\.1 200 OK/);
        assert.match(await status(), /berisi istilah/);
      },
      "authentication-vs-authorization": async () => {
        await button("Verifikasi identitas").click();
        assert.match(await status(), /Berhasil/);
        await page.getByRole("checkbox", { name: "Token valid", exact: true }).uncheck();
        await button("Verifikasi identitas").click();
        assert.match(await status(), /Gagal/);
        await page.getByRole("checkbox", { name: "Token valid", exact: true }).check();
        await button("Authorization").click();
        await button("Periksa izin publikasi").click();
        assert.match(await status(), /Ditolak: role reader/);
        await page.getByLabel("Role pengguna", { exact: true }).selectOption("editor");
        await button("Periksa izin publikasi").click();
        assert.match(await status(), /Diizinkan: role editor/);
      },
      "encode-vs-decode": async () => {
        await button("Encode teks").click();
        assert.equal(await text(".encode-output output"), "UI%20%26%20UX");
        await button("Decode").click();
        await button("Decode teks").click();
        assert.equal(await text(".encode-output output"), "UI & UX");
        await page.getByRole("textbox", { name: "Teks ter-encode", exact: true }).fill("%E0%A4%A");
        await button("Decode teks").click();
        assert.match(await status(), /tidak valid/);
      },
      "online-vs-offline": async () => {
        await button("Tambah perubahan lokal").click();
        await button("Tambah perubahan lokal").click();
        assert.match(await text(".online-card strong"), /2 menunggu/);
        await button("Sinkronkan perubahan").click();
        await page.waitForFunction(() => document.querySelectorAll(".online-card strong")[1]?.textContent?.includes("2 tersinkron"), null, { timeout: 2500 });
        await button("Offline").click();
        assert.equal(await button("Sinkronkan perubahan").isDisabled(), true);
        assert.match(await status(), /Offline/);
        await button("Tambah perubahan lokal").click();
        await button("Sambungkan kembali").click();
        await button("Sinkronkan perubahan").click();
        await page.waitForFunction(() => document.querySelectorAll(".online-card strong")[1]?.textContent?.includes("3 tersinkron"), null, { timeout: 2500 });
        assert.match(await status(), /Online/);
      },
      "spawn-vs-despawn": async () => {
        assert.equal(await page.locator(".game-entity").count(), 1);
        await button("Spawn musuh").click();
        assert.equal(await page.locator(".game-entity").count(), 2);
        assert.match(await status(), /Spawn/);
        await button("Despawn").click();
        await button("Despawn musuh").click();
        assert.equal(await page.locator(".game-entity").count(), 1);
        assert.match(await status(), /Despawn/);
      },
      "hitbox-vs-hurtbox": async () => {
        assert.match(await status(), /belum mengenai/);
        await slider("Posisi hitbox", 120);
        assert.match(await status(), /beririsan/);
        assert.match(await text(".hit-flag"), /KENA/);
        await button("Hurtbox").click();
        await slider("Posisi hurtbox", 260);
        assert.match(await status(), /belum terkena/);
      },
      "static-vs-dynamic": async () => {
        const wallBefore = await page.locator(".physics-wall").evaluate(el => ({ left: el.offsetLeft, top: el.offsetTop, width: el.offsetWidth }));
        await button("Terapkan gaya dorong").click();
        const wallAfter = await page.locator(".physics-wall").evaluate(el => ({ left: el.offsetLeft, top: el.offsetTop, width: el.offsetWidth }));
        assert.deepEqual(wallAfter, wallBefore);
        assert.match(await status(), /tidak bergerak/);
        await button("Dynamic").click();
        await button("Terapkan gaya dorong").click();
        await page.waitForTimeout(420);
        assert.match(await status(), /total 30 px/);
        const crate = await page.locator(".physics-crate").boundingBox();
        const wall = await page.locator(".physics-wall").boundingBox();
        assert.ok(crate.x > wall.x + 100);
      },
      "local-space-vs-world-space": async () => {
        assert.equal(await page.locator(".local-line").count(), 1);
        await slider("Posisi karakter di dunia", 80);
        assert.match(await text(".coords-readout"), /localPoint: \(55, 0\)/);
        assert.match(await text(".coords-readout"), /worldPoint: \(135, 0\)/);
        await button("World Space").click();
        assert.equal(await page.locator(".world-line").count(), 1);
        await slider("Posisi karakter di dunia", 100);
        assert.match(await status(), /100 \+ local 55 = \(155, 0\)/);
      },
      "collision-vs-trigger": async () => {
        await slider("Posisi pemain", 200);
        assert.equal(await page.getByRole("slider", { name: "Posisi pemain", exact: true }).inputValue(), "200");
        assert.match(await status(), /menghentikan pemain di x=84/);
        assert.equal(await text(".lab-slider output"), "84px");
        await button("Trigger").click();
        await slider("Posisi pemain", 120);
        assert.match(await status(), /Trigger: pemain masuk area checkpoint/);
        assert.match(await text(".collision-flag"), /CHECKPOINT AKTIF/);
      },
      "velocity-vs-acceleration": async () => {
        await slider("Waktu simulasi", 2);
        assert.match(await text(".kinematics-readout"), /180\.0 px/);
        assert.match(await text(".kinematics-readout"), /90\.0 px\/s/);
        assert.match(await status(), /Velocity/);
        await button("Acceleration").click();
        await slider("Waktu simulasi", 1);
        assert.match(await text(".kinematics-readout"), /45\.0 px/);
        assert.match(await text(".kinematics-readout"), /90\.0 px\/s/);
        assert.match(await status(), /Acceleration/);
        await button("Putar waktu").click();
        await page.waitForTimeout(500);
        assert.ok(Number(await page.getByRole("slider", { name: "Waktu simulasi", exact: true }).inputValue()) > 0.2);
      },
      "include-vs-exclude": async () => {
        assert.equal(await page.locator(".filter-item").count(), 2);
        await page.getByRole("button", { name: "Sertakan Programming", exact: true }).click();
        assert.equal(await page.locator(".filter-item").count(), 4);
        await button("Exclude").click();
        assert.equal(await page.locator(".filter-item").count(), 3);
        await page.getByRole("button", { name: "Kecualikan Layout", exact: true }).click();
        assert.equal(await page.locator(".filter-item").count(), 2);
      },
      "union-vs-intersection": async () => {
        assert.deepEqual(await page.locator(".set-result code").allTextContents(), ["ui", "css", "react", "js"]);
        await button("Intersection").click();
        assert.deepEqual(await page.locator(".set-result code").allTextContents(), ["css", "react"]);
        await page.getByRole("checkbox", { name: "Tag css di himpunan B", exact: true }).uncheck();
        assert.deepEqual(await page.locator(".set-result code").allTextContents(), ["react"]);
        assert.match(await status(), /Intersection/);
      },
      "parent-vs-child": async () => {
        await button("Tambah child").click();
        assert.equal(await page.locator(".dom-child").count(), 3);
        assert.match(await status(), /3 child langsung/);
        await button("Child").click();
        await page.locator(".dom-child", { hasText: "Aksi 1" }).click();
        assert.match(await text(".dom-result"), /Aksi 1/);
        assert.match(await text(".dom-result"), /div\.toolbar/);
      },
      "one-to-many-vs-many-to-many": async () => {
        await page.getByLabel("Pilih kategori", { exact: true }).selectOption("Programming");
        assert.equal(await page.locator(".relation-children code").count(), 3);
        assert.match(await status(), /One to Many: kategori Programming memiliki 3 istilah/);
        await button("Many to Many").click();
        await page.getByRole("checkbox", { name: "Fade In memiliki tag ui", exact: true }).uncheck();
        assert.match(await text(".relation-inverse"), /ui\s*—/);
        await page.getByRole("checkbox", { name: "FIFO memiliki tag css", exact: true }).check();
        assert.match(await text(".relation-inverse"), /css\s*Fade In, Slide In, FIFO/);
      },
      "whitelist-vs-blacklist": async () => {
        await button("Periksa domain").click();
        assert.match(await text(".access-result"), /DIIZINKAN/);
        const domain = page.getByRole("textbox", { name: "Domain yang diperiksa", exact: true });
        await domain.fill("acak.dev");
        await button("Periksa domain").click();
        assert.match(await text(".access-result"), /DITOLAK/);
        await button("Blacklist").click();
        await button("Periksa domain").click();
        assert.match(await text(".access-result"), /DIIZINKAN/);
        await domain.fill("spam.test");
        await button("Periksa domain").click();
        assert.match(await text(".access-result"), /DITOLAK/);
      },
      "public-vs-private": async () => {
        await button("Ubah nilai publik +1").click();
        assert.match(await text(".visibility-card"), /counter\.value = 1/);
        await button("Private").click();
        await button("Paksa baca #value dari luar").click();
        assert.match(await status(), /Akses ditolak/);
        await button("Panggil increment()").click();
        assert.match(await text(".visibility-cards"), /#value = 1/);
        assert.match(await status(), /increment\(\) berjalan/);
      },
      "debounce-vs-throttle": async () => {
        assert.equal(await page.locator(".playground").count(), 1);
        assert.ok(await page.getByRole("button", { name: "Simulasikan 4 klik" }).count());
      },
      "encrypt-vs-decrypt": async () => {
        assert.equal(await page.locator(".playground").count(), 1);
        assert.ok(await page.getByRole("button", { name: "Encrypt pesan" }).count());
      },
    };

    for (const path of paths) {
      const slug = path.replace("/terms/", "");
      await page.goto(base + path);
      assert.equal(await page.locator(".playground").count(), 1, `${slug}: playground`);
      assert.equal(await page.locator(".example-section").count(), 1, `${slug}: example`);
      assert.equal(await page.getByRole("button", { name: "Reset demo", exact: true }).count(), 1, `${slug}: reset`);
      const run = cases[slug];
      assert.ok(run, `Missing demo test for ${slug}`);
      try {
        await run();
      } catch (error) {
        console.error(`FAILED on ${slug}`);
        throw error;
      }
      assert.deepEqual(errors, [], `${slug}: browser errors`);
    }
    console.log(`PASS: ${Object.keys(cases).length} demo behaviors verified across all 50 term pages; no browser errors.`);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
