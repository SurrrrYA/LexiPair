const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const base = process.env.BASE_URL || "http://localhost:3000";

(async () => {
  const browser = await chromium.launch();
  try {
    // Even a dark OS starts in Light; an explicit saved choice wins afterwards.
    const context = await browser.newContext({ colorScheme: "dark", viewport: { width: 1440, height: 1000 } });
    const page = await context.newPage();
    const errors = [];
    context.on("page", tab => tab.on("pageerror", error => errors.push(error.message)));
    page.on("pageerror", error => errors.push(error.message));
    page.on("console", message => {
      if (message.type() === "error" && /same key|hydration|hydrating/i.test(message.text())) errors.push(message.text());
    });
    await page.goto(base);
    assert.equal(await page.locator("html").getAttribute("data-theme"), "light");
    await page.getByRole("button", { name: "Aktifkan tema gelap" }).click();
    await page.reload();
    assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
    await page.getByRole("button", { name: "Aktifkan tema terang" }).click();
    const paths = await page.locator(".card-main").evaluateAll(links => links.map(link => link.getAttribute("href")));
    assert.equal(paths.length, 203);
    const summaries = new Set();
    for (const path of paths) {
      await page.goto(`${base}${path}`);
      summaries.add(await page.locator(".difference-summary p").innerText());
      assert.ok((await page.locator(".mistake-callout p").innerText()).length > 30, `${path}: missing misconception`);
      assert.equal(await page.locator(".code-explanation").count(), 2);
      await page.getByRole("button", { name: "Coba contoh", exact: true }).click();
      assert.equal(await page.locator(".example-branch pre").count(), 2);
      await page.getByRole("button", { name: "Lihat hasil", exact: true }).click();
      const results = await page.locator(".example-result p").allTextContents();
      assert.equal(results.length, 2);
      assert.notEqual(results[0], results[1], `${path}: results must distinguish both terms`);
      await page.getByRole("button", { name: "Reset contoh" }).click();
      assert.equal(await page.locator(".step-navigation [aria-current='step']").innerText(), "1\nKondisi awal");
      const related = await page.locator(".related a").evaluateAll(links => links.map(link => link.getAttribute("href")));
      assert.equal(related.length, 3);
      for (const link of related) {
        assert.notEqual(link, path);
        assert.ok(paths.includes(link), `${path}: broken related link ${link}`);
      }
    }
    assert.equal(summaries.size, 203, "Every pair needs its own summary");
    await page.goto(`${base}/terms/padding-vs-margin`);
    const range = page.getByRole("slider", { name: "Jarak" });
    await range.fill("36");
    assert.equal(await page.locator(".box-padding").evaluate(el => getComputedStyle(el).paddingTop), "36px");
    await page.getByRole("button", { name: "Margin", exact: true }).click();
    assert.equal(await page.locator(".box-margin").evaluate(el => getComputedStyle(el).marginTop), "36px");
    await page.getByRole("button", { name: "Reset demo" }).click();
    assert.equal(await range.inputValue(), "24");
    await page.getByRole("button", { name: "Mode fokus", exact: true }).click();
    assert.equal(await page.locator(".header").isVisible(), false);
    await page.getByRole("button", { name: "Perbesar teks bacaan" }).click();
    assert.equal(await page.locator(".definition").first().evaluate(el => getComputedStyle(el).fontSize), "18px");
    await page.keyboard.press("Escape");
    assert.equal(await page.locator(".header").isVisible(), true);

    const timerPage = await context.newPage();
    await timerPage.clock.install();
    await timerPage.goto(`${base}/terms/debounce-vs-throttle`);
    await timerPage.getByRole("button", { name: "Simulasikan 4 klik" }).click();
    await timerPage.clock.runFor(1100);
    assert.equal(await timerPage.locator(".event-input strong").innerText(), "4");
    const counts = await timerPage.locator(".lab-comparison strong").allTextContents();
    assert.deepEqual(counts, ["2 eksekusi", "2 eksekusi"]);
    await timerPage.getByRole("button", { name: "Reset demo" }).click();
    await timerPage.getByRole("button", { name: "Kirim event klik" }).click();
    await timerPage.getByRole("button", { name: "Reset demo" }).click();
    await timerPage.clock.runFor(500);
    assert.deepEqual(await timerPage.locator(".lab-comparison strong").allTextContents(), ["0 eksekusi", "0 eksekusi"]);
    await timerPage.close();

    await page.goto(`${base}/terms/encrypt-vs-decrypt`);
    const message = "Halo Indonesia 👋 — pesan uji";
    await page.getByRole("textbox", { name: /Pesan asli/ }).fill(message);
    await page.getByRole("button", { name: "Encrypt pesan" }).click();
    await page.getByRole("button", { name: "Decrypt hasil" }).click();
    await page.locator(".plain-output").filter({ hasText: message }).waitFor();
    const cipher = await page.locator(".cipher-output").innerText();
    assert.match(cipher, /^[0-9a-f]+$/);
    await page.getByRole("button", { name: "Encrypt pesan" }).click();
    await page.getByRole("button", { name: "Decrypt hasil" }).click();
    await page.locator(".plain-output").filter({ hasText: message }).waitFor();
    assert.notEqual(await page.locator(".cipher-output").innerText(), cipher, "New encryption uses fresh random material");
    await page.getByRole("textbox", { name: /Pesan asli/ }).fill("Pesan baru");
    assert.equal(await page.getByRole("button", { name: "Decrypt hasil" }).isDisabled(), true);
    await page.getByRole("button", { name: "Reset demo" }).click();
    assert.equal(await page.getByRole("textbox", { name: /Pesan asli/ }).inputValue(), "Halo LexiPair");

    for (const theme of ["terang", "gelap"]) {
      await page.getByRole("button", { name: `Aktifkan tema ${theme}` }).click();
      for (const width of [375, 768, 1280]) {
        await page.setViewportSize({ width, height: 900 });
        for (const path of ["/", "/terms/padding-vs-margin", "/terms/encrypt-vs-decrypt", "/terms/rotate-clockwise-vs-rotate-counterclockwise"]) {
          await page.goto(`${base}${path}`);
          if (path !== "/") {
            await page.getByRole("button", { name: "Coba contoh", exact: true }).click();
          }
          assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `${theme}: ${path} overflow at ${width}px`);
        }
      }
    }
    assert.deepEqual(errors, []);
    console.log("PASS: all 203 worked examples, individual summaries/misconceptions, valid related links, theme defaults/persistence, spacing slider, focus/Escape/text size, real timer behavior/reset, AES-GCM Unicode round trip/randomness/reset, both themes at 375/768/1280px; no browser errors.");
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
