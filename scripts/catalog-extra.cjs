const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const base = process.env.BASE_URL || "http://localhost:3000";

const newSlugs = [
  "display-none-vs-visibility-hidden", "content-box-vs-border-box", "gap-vs-margin", "rem-vs-em",
  "border-vs-outline", "overflow-hidden-vs-overflow-auto", "active-vs-selected", "loading-vs-disabled",
  "empty-state-vs-skeleton", "error-vs-warning", "focus-vs-focus-visible", "null-vs-undefined",
  "promise-all-vs-promise-allsettled", "usestate-vs-usereducer", "useref-vs-usestate", "props-vs-state",
  "any-vs-unknown", "flatmap-vs-map", "type-vs-interface", "try-catch-vs-error-boundary",
  "cookies-vs-localstorage", "jwt-vs-session", "symmetric-encryption-vs-asymmetric-encryption",
  "csrf-vs-xss", "get-vs-post", "tcp-vs-udp", "cors-vs-csp", "update-vs-fixedupdate",
  "rigidbody-vs-transform", "kinematic-vs-dynamic", "raycast-vs-collider", "perspective-vs-orthographic",
  "delta-time-vs-frame-rate", "composition-vs-inheritance", "eager-vs-lazy", "idempotent-vs-non-idempotent",
  "sql-vs-nosql", "inner-join-vs-left-join", "primary-key-vs-foreign-key", "normalization-vs-denormalization",
  "radio-vs-segmented-control", "dialog-vs-alert-dialog",
];

(async () => {
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 950 } });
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
    for (const slug of newSlugs) assert.ok(paths.includes(`/terms/${slug}`), `missing route ${slug}`);

    for (const slug of newSlugs) {
      await page.goto(`${base}/terms/${slug}`);
      assert.equal(await page.locator(".playground").count(), 1, `${slug}: playground`);
      assert.equal(await page.locator(".example-section").count(), 1, `${slug}: example`);
      assert.equal(await page.getByRole("button", { name: "Reset demo", exact: true }).count(), 1, `${slug}: reset`);
      const names = await page.locator(".comparison-panel h2").allTextContents();
      assert.equal(names.length, 2, `${slug}: names`);
      for (const name of names) {
        await page.getByRole("button", { name: "Reset demo", exact: true }).click();
        await page.locator(".playground .segmented button").filter({ hasText: name }).first().click();
        const before = await page.locator(".lab-status").innerText();
        await page.locator("[data-demo-action]").first().click();
        await page.waitForTimeout(60);
        const after = await page.locator(".lab-status").innerText();
        assert.notEqual(after, before, `${slug} / ${name}: action "[data-demo-action]" harus mengubah status demo`);
      }
      assert.deepEqual(errors, [], `${slug}: browser errors`);
    }
    console.log(`PASS: 203 routes, 16 categories; ${newSlugs.length} new pairs have working A/B actions that change their demo status; no browser errors.`);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
