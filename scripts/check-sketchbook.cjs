/* eslint-disable @typescript-eslint/no-require-imports -- Standalone CommonJS test runner */
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const origin = process.env.PREVIEW_URL || "http://127.0.0.1:3000";
async function check(browser, width) {
  const page = await browser.newPage({
    viewport: { width, height: 860 },
    reducedMotion: width === 320 ? "reduce" : "no-preference",
  });
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on("pageerror", (e) => {
    errors.push(e.message);
    console.error(e.message);
  });
  page.on("console", (m) => {
    if (m.type() === "error") console.error(m.text().slice(0, 180));
  });
  const fit = async () =>
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    );
  const snapshot = async (name) => {
    await fit();
    if (process.env.CAPTURE)
      await page.screenshot({
        fullPage: true,
        path: process.env.CAPTURE + "/" + name + width + ".png",
      });
  };
  await page.goto(origin);
  await page.waitForSelector(".book", { state: "attached" });
  if (width !== 320) {
    await page.locator("#skip").click();
    await page.locator("#again").click();
    await page.locator("#skip").click();
  }
  await snapshot("home");
  const ds = page.locator("details");
  assert.equal(await ds.count(), 10);
  for (let i of [0, 2, 3, 4, 5, 6, 7, 8, 9, 1]) {
    const d = ds.nth(i);
    await d.locator("summary").click();
    assert.equal(await page.locator("details[open]").count(), 1);
    assert(
      await d.evaluate((el) => el.open && !!el.querySelector(".paper canvas")),
    );
    await fit();
  }
  await ds.nth(1).locator("summary").press("Enter");
  assert.equal(await page.locator("details[open]").count(), 0);
  const books = page.locator(".book");
  assert.equal(await books.count(), 6);
  for (const book of await books.all()) {
    await book.click();
    assert.equal(
      await page.locator("#title").innerText(),
      await book.getAttribute("aria-label"),
    );
    await page.keyboard.press("Escape");
  }
  await page.locator('nav a[href="/blog"]').click();
  await page.waitForSelector("#spread .lettering", { state: "attached" });
  if (width !== 320) await page.locator("#skip").click();
  await snapshot("writing");
  await page.locator('a[href="/blog/why-golang-has-no-class"]').click();
  await page.waitForSelector("#heading .lettering", { state: "attached" });
  assert.equal(await page.locator("pre").count(), 3);
  await page.locator("#bookmark").click();
  await page.locator(".readingbar a").click();
  await page.locator("#resume").click();
  await page.waitForSelector("#reader");
  assert.equal(await page.locator("pre").count(), 3);
  await page.getByRole("link", { name: "Next entry" }).click();
  await page.waitForSelector(
    '#reader[data-slug="tangent-into-optimal-transport"]',
  );
  assert.equal(await page.locator(".prose img").count(), 4);
  assert.equal(await page.locator(".aside").count(), 5);
  await fit();
  await page.getByRole("link", { name: "Next entry" }).click();
  await page.waitForSelector('#reader[data-slug="Genrec"]');
  await page.locator('nav a[href="/#work"]').click();
  await page.waitForSelector("#work .lettering", { state: "attached" });
  await fit();
  assert.deepEqual(errors, []);
  await page.close();
  console.log("Passed", width);
}
(async () => {
  const browser = await chromium.launch();
  try {
    for (const width of [1280, 390, 320]) await check(browser, width);
  } finally {
    await browser.close();
  }
})();
