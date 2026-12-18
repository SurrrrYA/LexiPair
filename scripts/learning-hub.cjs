const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const { readFile } = require("node:fs/promises");
const base = process.env.BASE_URL || "http://localhost:3000";

(async () => {
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 950 } });
    const page = await context.newPage();
    page.on("dialog", dialog => dialog.accept());
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });

    await page.goto(base);
    assert.equal((await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--accent").trim())).toLowerCase(), "#0b72d6");
    const sitemapRes = await context.request.get(`${base}/sitemap.xml`);
    assert.equal(sitemapRes.status(), 200);
    assert.match(await sitemapRes.text(), /\/terms\/gap-vs-margin/);
    assert.equal((await context.request.get(`${base}/robots.txt`)).status(), 200);
    await page.goto(`${base}/terms/gap-vs-margin`);
    assert.equal(await page.locator('script[type="application/ld+json"]').count(), 1);
    assert.equal(await page.locator('link[rel="canonical"]').count(), 1);
    await page.goto(base);
    assert.equal(await page.locator(".term-card").count(), 203);
    assert.equal(await page.locator(".category-button").count(), 17);
    assert.match(await page.locator(".hero-stats").innerText(), /203\s+pasangan istilah/);
    assert.match(await page.locator(".hero-stats").innerText(), /16\s+kategori/);
    const paths = await page.locator(".card-main").evaluateAll(links => links.map(link => link.getAttribute("href")));
    assert.equal(new Set(paths).size, 203);

    // Alias pencarian Bahasa Indonesia
    await page.getByRole("textbox", { name: "Cari pasangan istilah" }).fill("gulir tak terbatas");
    await page.locator(".term-card").filter({ hasText: "Infinite Scroll" }).waitFor();
    await page.getByRole("button", { name: "Reset filter" }).click();

    // Filter level
    await page.getByLabel("Filter level").selectOption("Dasar");
    assert.ok(await page.locator(".term-card").count() > 0);
    assert.ok(await page.locator(".term-card").count() < 203);
    await page.getByRole("button", { name: "Reset filter" }).click();

    // Kategori baru & kuis konsep pada 8 kategori baru
    const newCategories = ["Aksesibilitas", "Git & Kolaborasi", "Testing & Kualitas", "Database & API", "DevOps & Cloud", "AI Dasar", "Desain & UX", "Arsitektur & Web"];
    for (const name of newCategories) {
      await page.locator(".category-button").filter({ hasText: name }).click();
      const count = await page.locator(".term-card").count();
      assert.ok(count >= 4, `${name}: ${count} cards`);
      await page.locator(".card-main").first().click();
      await page.locator(".playground").waitFor();
      assert.equal(await page.locator(".concept-quiz-stage .quiz-option").count(), 2);
      const before = await page.locator(".lab-status").innerText();
      await page.locator(".concept-quiz-stage .quiz-option").first().click();
      const after = await page.locator(".lab-status").innerText();
      assert.notEqual(after, before, `${name}: quiz feedback`);
      await page.locator(".playground .secondary-button").filter({ hasText: "Soal berikutnya" }).click();
      assert.match(await page.locator(".lab-status").innerText(), /Pertanyaan:/);
      await page.goto(base);
    }
    await page.getByRole("button", { name: "Reset filter" }).click();
    assert.equal(await page.locator(".term-card").count(), 203);

    // Detail: level, kuis, catatan
    await page.goto(`${base}/terms/gap-vs-margin`);
    assert.match(await page.locator(".detail-heading .level-badge").innerText(), /Level/);
    const defA = await page.locator(".panel-a .definition").innerText();
    const pairNames = await page.locator(".comparison-panel h2").allTextContents();
    const statement = await page.locator(".study-panel .quiz-statement").innerText();
    const correctName = statement === defA ? pairNames[0] : pairNames[1];
    await page.locator(".study-panel .quiz-option").filter({ hasText: correctName }).click();
    await page.locator(".study-status").filter({ hasText: "Sudah selesai" }).waitFor();
    await page.locator("#personal-note").fill("Catatan uji belajar LexiPair");
    await page.getByRole("button", { name: "Simpan catatan" }).click();
    await page.reload();
    assert.equal(await page.locator("#personal-note").inputValue(), "Catatan uji belajar LexiPair");

    // Halaman belajar: progres, flashcard, tantangan harian, glosarium, reset
    await page.goto(`${base}/belajar`);
    await page.getByRole("heading", { name: /Belajar bertahap/ }).waitFor();
    assert.match(await page.locator(".learn-summary").innerText(), /[1-9]\d* \/ 203/);
    assert.equal(await page.locator(".path-card").count(), 6);
    await page.locator(".flashcard").getByRole("button", { name: "Tampilkan jawaban" }).click();
    await page.locator(".flashcard").getByRole("button", { name: "Benar ✓" }).click();
    const srsIntervals = await page.evaluate(() => Object.values(JSON.parse(localStorage.getItem("lexipair-learning-v1") || "{}").srs || {}).map(card => card.interval));
    assert.ok(srsIntervals.includes(1), "flashcard benar harus dijadwalkan ulang");
    await page.getByLabel("Kategori ujian").selectOption("git");
    await page.getByRole("button", { name: "Mulai ujian" }).click();
    await page.locator(".exam-box .quiz-option").first().click();
    await page.locator(".exam-box .quiz-feedback").waitFor();
    await page.locator(".glossary-group a").first().waitFor();
    assert.equal(await page.locator(".glossary-group a").count(), 203);
    await page.getByRole("searchbox", { name: "Cari di glosarium" }).fill("gulir tak terbatas");
    assert.equal(await page.locator(".glossary-group a").count(), 1);
    await page.getByRole("searchbox", { name: "Cari di glosarium" }).fill("");
    assert.equal(await page.locator(".glossary-group a").count(), 203);
    assert.ok(await page.locator(".learn-card .quiz-box").count() >= 1);
    const downloading = page.waitForEvent("download");
    await page.getByRole("button", { name: "Ekspor progres" }).click();
    const exportedFile = await downloading;
    const exported = JSON.parse(await readFile(await exportedFile.path(), "utf8"));
    assert.ok(Array.isArray(exported.done) && exported.notes["gap-vs-margin"]);
    const imported = { done: ["gap-vs-margin"], wrong: [], notes: { "gap-vs-margin": "Catatan impor" }, srs: {}, activity: {}, lastDay: "", streak: 0 };
    await page.locator('input[aria-label="Impor file progres"]').setInputFiles({ name: "progres.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(imported)) });
    await page.waitForFunction(() => document.querySelector(".learn-summary")?.textContent?.includes("1 / 203"));
    assert.match(await page.locator(".learn-reset").innerText(), /berhasil diimpor/);
    await page.getByRole("button", { name: "Reset progres belajar" }).click();
    await page.waitForFunction(() => document.querySelector(".learn-summary")?.textContent?.includes("0 / 203"));
    await page.reload();
    await page.getByRole("heading", { name: /Belajar bertahap/ }).waitFor();
    assert.match(await page.locator(".learn-summary").innerText(), /0 \/ 203/);
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem("lexipair-learning-v1") || "{}").notes ? Object.keys(JSON.parse(localStorage.getItem("lexipair-learning-v1")).notes).length : -1), 0);
    assert.deepEqual(errors, []);
    console.log("PASS: 203 routes, 16 categories, alias search, level filter, concept quizzes, detail quiz/notes, learning hub progress, flashcard, glossary A-Z, daily challenge, reset; no browser errors.");
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
