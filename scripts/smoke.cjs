const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const { readFile } = require("node:fs/promises");
const base = process.env.BASE_URL || "http://localhost:3000";
(async () => {
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, permissions: ["clipboard-read", "clipboard-write"] });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.goto(base);
    await page.getByRole("button", { name: "Tampilan list", exact: true }).click();
    await page.getByRole("button", { name: "Tampilan grid", exact: true }).click();
    assert.equal(await page.locator(".term-card").count(), 203);
    const paths = await page.locator(".card-main").evaluateAll(links => links.map(link => link.getAttribute("href")));
    assert.equal(new Set(paths).size, 203);
    await page.keyboard.press("Control+k");
    assert.equal(await page.getByRole("textbox", { name: "Cari pasangan istilah" }).evaluate(el => el === document.activeElement), true);
    await page.getByRole("textbox", { name: "Cari pasangan istilah" }).fill("debouce");
    assert.match(await page.locator(".term-grid").innerText(), /Debounce/);
    await page.getByRole("textbox", { name: "Cari pasangan istilah" }).fill("zzzznonexistentzzzz");
    await page.getByRole("heading", { name: "Belum ketemu pasangannya" }).waitFor();
    await page.getByRole("button", { name: "Reset filter" }).click();
    await page.getByRole("checkbox", { name: "Hanya dengan demo" }).check();
    assert.ok(await page.locator(".term-card").count() > 0);
    assert.equal(await page.locator(".reading-badge").count(), 0);
    await page.getByRole("button", { name: "Reset filter" }).click();
    await page.getByRole("button", { name: "Simpan Fade In vs Fade Out", exact: true }).click();
    await page.getByRole("navigation").getByRole("link", { name: "Koleksi saya" }).click();
    await page.getByRole("heading", { name: "Koleksi istilahmu." }).waitFor();
    assert.equal(await page.locator(".term-card").count(), 1);
    await page.reload();
    await page.getByRole("heading", { name: "Koleksi istilahmu." }).waitFor();
    await page.locator(".term-card").waitFor();
    assert.equal(await page.locator(".term-card").count(), 1);
    await page.getByRole("button", { name: "Ekspor cheatsheet" }).click();
    const downloading = page.waitForEvent("download");
    await page.getByRole("button", { name: "JSON (.json)", exact: true }).click();
    const file = await downloading;
    const exported = JSON.parse(await readFile(await file.path(), "utf8"));
    assert.equal(exported.length, 1);
    assert.equal(exported[0].slug, "fade-in-vs-fade-out");
    await page.getByRole("button", { name: "Aktifkan tema gelap" }).click();
    await page.reload();
    assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
    await page.getByRole("button", { name: "Aktifkan tema terang" }).click();
    await page.goto(`${base}/terms/fade-in-vs-fade-out`);
    await page.getByRole("button", { name: "Putar", exact: true }).click();
    assert.ok(await page.locator(".animate-fade-a").count());
    await page.getByRole("button", { name: "Fade Out", exact: true }).click();
    await page.getByRole("button", { name: "Putar", exact: true }).click();
    assert.ok(await page.locator(".animate-fade-b").count());
    await page.getByLabel("Format penamaan").selectOption("snake_case");
    assert.match(await page.locator(".naming-values").innerText(), /fade_in/);
    await page.getByRole("button", { name: "Bagikan", exact: true }).click();
    await page.getByRole("status").filter({ hasText: "Tautan berhasil disalin." }).waitFor();
    await page.goto(`${base}/terms/fifo-vs-lifo`);
    await page.getByRole("button", { name: "Keluarkan pertama" }).click();
    assert.match(await page.locator(".queue-demo").innerText(), /Item 1 dikeluarkan/);
    await page.getByRole("button", { name: "Reset demo" }).click();
    await page.getByRole("button", { name: "LIFO", exact: true }).click();
    await page.getByRole("button", { name: "Keluarkan terakhir" }).click();
    assert.match(await page.locator(".queue-demo").innerText(), /Item 3 dikeluarkan/);
    for (const path of paths) {
      const response = await context.request.get(`${base}${path}`);
      assert.equal(response.status(), 200, path);
      assert.match(await response.text(), /property="og:title"/, path);
    }
    assert.equal((await context.request.get(`${base}/terms/tidak-ada`)).status(), 404);
    for (const width of [375, 768, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      for (const path of ["/", "/terms/padding-vs-margin"]) {
        await page.goto(`${base}${path}`);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `${path}: overflow at ${width}px`);
      }
    }
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`${base}/terms/fade-in-vs-fade-out`);
    await page.getByRole("button", { name: "Putar", exact: true }).click();
    const duration = await page.locator(".demo-object").evaluate(el => getComputedStyle(el).animationDuration);
    assert.ok(parseFloat(duration) < 0.01);
    assert.deepEqual(errors, []);
    console.log("PASS: 203 routes, metadata, fuzzy search, empty state, filters, grid/list, persistent bookmarks/theme, JSON export, naming, share, fade, FIFO/LIFO, 404, responsive widths, reduced motion; no browser errors.");
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
