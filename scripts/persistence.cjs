const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const base = process.env.BASE_URL || "http://localhost:3000";

(async () => {
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });

    await page.goto(base);
    assert.equal(await page.locator(".term-card").count(), 131);
    assert.equal(await page.locator("html").getAttribute("data-theme"), "light");

    // Change every catalog control.
    const search = page.getByRole("textbox", { name: "Cari pasangan istilah" });
    await search.fill("in");
    await page.getByLabel("Filter disiplin").selectOption("Design");
    await page.getByRole("checkbox", { name: "Hanya dengan demo" }).check();
    await page.getByLabel("Urutkan istilah").selectOption("az");
    await page.getByRole("button", { name: "Tampilan list", exact: true }).click();
    await page.waitForTimeout(150);
    const cardsBefore = await page.locator(".term-card").count();
    const slugsBefore = await page.locator(".card-main").evaluateAll(links => links.map(link => link.getAttribute("href")));
    assert.ok(cardsBefore > 0);
    assert.equal(await page.locator(".list-view").count(), 1);
    const savedUrl = page.url();
    assert.match(savedUrl, /q=in/);
    assert.match(savedUrl, /discipline=Design/);
    assert.match(savedUrl, /demo=1/);
    assert.match(savedUrl, /sort=az/);
    assert.match(savedUrl, /layout=list/);

    // Scroll the catalog and reload: filters, list layout, URL and scroll should return.
    await page.evaluate(() => window.scrollTo(0, 560));
    await page.waitForTimeout(300);
    const catalogScroll = await page.evaluate(() => Math.round(window.scrollY));
    assert.ok(catalogScroll > 300, `catalog did not scroll: ${catalogScroll}`);
    await page.reload();
    await page.waitForFunction(() => document.querySelectorAll(".term-card").length > 0);
    await page.waitForTimeout(450);
    assert.equal(await page.getByRole("textbox", { name: "Cari pasangan istilah" }).inputValue(), "in");
    assert.equal(await page.getByLabel("Filter disiplin").inputValue(), "Design");
    assert.equal(await page.getByRole("checkbox", { name: "Hanya dengan demo" }).isChecked(), true);
    assert.equal(await page.getByLabel("Urutkan istilah").inputValue(), "az");
    assert.equal(await page.getByRole("button", { name: "Tampilan list", exact: true }).getAttribute("aria-pressed"), "true");
    assert.equal(await page.locator(".term-card").count(), cardsBefore);
    assert.deepEqual(await page.locator(".card-main").evaluateAll(links => links.map(link => link.getAttribute("href"))), slugsBefore);
    assert.match(page.url(), /q=in/);
    assert.match(page.url(), /layout=list/);
    const restoredCatalogScroll = await page.evaluate(() => Math.round(window.scrollY));
    assert.ok(restoredCatalogScroll > 300, `catalog scroll not restored: ${restoredCatalogScroll}`);

    // Open the first term, then change reading preferences and scroll.
    await page.locator(".card-main").first().click();
    await page.waitForSelector(".reader-shell");
    const termPath = new URL(page.url()).pathname;
    const termTitle = await page.locator(".detail-heading h1").innerText();
    await page.getByRole("button", { name: "Mode fokus", exact: true }).click();
    await page.getByRole("button", { name: "Perbesar teks bacaan" }).click();
    await page.getByLabel("Format penamaan").selectOption("snake_case");
    await page.waitForTimeout(250);
    const detailScroll = await page.evaluate(() => Math.round(window.scrollY));
    assert.equal(detailScroll, 0);
    await page.evaluate(() => window.scrollTo(0, 900));
    await page.waitForTimeout(300);
    const savedDetailScroll = await page.evaluate(() => Math.round(window.scrollY));
    assert.ok(savedDetailScroll > 500, `detail did not scroll: ${savedDetailScroll}`);

    // Refresh the term: all reading preferences and scroll must be restored.
    await page.reload();
    await page.locator(".reader-shell.focus-mode.large-text").waitFor();
    await page.waitForTimeout(450);
    assert.equal(await page.locator(".reader-shell.focus-mode.large-text").count(), 1);
    assert.equal(await page.getByLabel("Format penamaan").inputValue(), "snake_case");
    assert.equal(await page.locator(".header").isVisible(), false);
    const restoredDetailScroll = await page.evaluate(() => Math.round(window.scrollY));
    assert.ok(restoredDetailScroll > 500, `detail scroll not restored: ${restoredDetailScroll}`);
    assert.equal(await page.locator("html").getAttribute("data-theme"), "light");

    // Returning to the catalog restores the previous filtered view and scroll.
    await page.getByRole("link", { name: "Kembali ke eksplorasi" }).click();
    await page.waitForSelector(".term-card");
    await page.waitForTimeout(500);
    assert.equal(await page.getByRole("textbox", { name: "Cari pasangan istilah" }).inputValue(), "in");
    assert.equal(await page.getByLabel("Filter disiplin").inputValue(), "Design");
    assert.equal(await page.getByRole("checkbox", { name: "Hanya dengan demo" }).isChecked(), true);
    assert.equal(await page.getByRole("button", { name: "Tampilan list", exact: true }).getAttribute("aria-pressed"), "true");
    assert.equal(await page.locator(".term-card").count(), cardsBefore);
    const backCatalogScroll = await page.evaluate(() => Math.round(window.scrollY));
    assert.ok(backCatalogScroll > 300, `catalog scroll after back not restored: ${backCatalogScroll}`);
    assert.equal(await page.locator(".continue-reading").count(), 1);
    assert.match(await page.locator(".continue-reading").innerText(), new RegExp(termTitle.split(" vs. ")[0]));
    assert.equal(await page.locator(".continue-reading").getAttribute("href"), termPath);
    assert.equal(await page.locator(".header nav a.active").innerText(), "Eksplorasi");

    // Persistent catalog state must also reload after a full document navigation.
    await page.reload();
    await page.waitForSelector(".term-card");
    await page.waitForTimeout(350);
    assert.equal(await page.getByRole("textbox", { name: "Cari pasangan istilah" }).inputValue(), "in");
    assert.equal(await page.locator(".term-card").count(), cardsBefore);
    assert.equal(await page.locator(".continue-reading").count(), 1);

    // Explicit "Eksplorasi" navigation clears the collection view but keeps filters.
    await page.getByRole("navigation").getByRole("link", { name: "Koleksi saya" }).click();
    await page.getByRole("heading", { name: "Koleksi istilahmu." }).waitFor();
    assert.equal(await page.getByRole("textbox", { name: "Cari pasangan istilah" }).inputValue(), "in");
    await page.getByRole("navigation").getByRole("link", { name: "Eksplorasi" }).click();
    await page.getByRole("heading", { name: "Temukan pasangan istilahmu." }).waitFor();
    await page.waitForFunction(() => (document.querySelector('input[aria-label="Cari pasangan istilah"]'))?.value === "in");
    assert.equal(await page.getByRole("textbox", { name: "Cari pasangan istilah" }).inputValue(), "in");
    assert.equal(await page.getByLabel("Filter disiplin").inputValue(), "Design");

    assert.deepEqual(errors, []);
    console.log(`PASS: catalog filters/view/URL (${cardsBefore} cards), catalog scroll, detail focus/large text/naming/scroll, last-read link, back state, reload state, and collection navigation persisted; no browser errors.`);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
