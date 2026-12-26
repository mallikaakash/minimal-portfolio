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
  assert.equal(
    await page.locator("#experience details,#projects details").count(),
    0,
  );
  assert.equal(await page.locator(".job > .stamp > svg image").count(), 6);
  assert.equal(await page.locator(".projectSheet a").count(), 3);
  const paragraphs = page.locator(".workCopy p");
  assert.equal(await paragraphs.count(), 18);
  assert(
    await paragraphs.evaluateAll((nodes) =>
      nodes.every(
        (el) => el.offsetHeight && getComputedStyle(el).clipPath === "none",
      ),
    ),
  );
  const awards = page.locator("#research details");
  await awards.locator("summary").click();
  await awards.locator(".paper canvas").first().waitFor({ state: "attached" });
  await fit();
  await awards.locator("summary").press("Enter");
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
