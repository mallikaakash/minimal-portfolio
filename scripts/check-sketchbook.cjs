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
  // Observe the server HTML before hydration, including on cached #top reloads.
  await page.addInitScript(() => {
    window.exposedFont = false;
    function sample() {
      const title = document.querySelector("h1");
      if (title && getComputedStyle(title).visibility === "visible") {
        if (!title.querySelector(".lettering")) window.exposedFont = true;
        return;
      }
      requestAnimationFrame(sample);
    }
    requestAnimationFrame(sample);
  });
  await page.goto(origin + "/#top");
  for (let attempt = 0; attempt < 2; attempt++) {
    if (attempt) await page.reload();
    await page.waitForSelector("h1 .lettering");
    assert.equal(await page.evaluate(() => window.exposedFont), false);
  }
  await page.goto(origin);
  await page.waitForSelector(".book", { state: "attached" });
  const assertNoPlaybackControls = async () => {
    assert.equal(await page.locator("#again, #skip, #replay").count(), 0);
  };
  await assertNoPlaybackControls();
  if (width !== 320) {
    await page.waitForFunction(
      () =>
        document
          .querySelector("main")
          .style.getPropertyValue("--accentReveal") === "1",
      null,
      { timeout: 15000 },
    );
    const visit = async (id) => {
      await page.locator("#" + id).evaluate((el) => el.scrollIntoView());
      await page.evaluate(
        () =>
          new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(resolve)),
          ),
      );
    };
    const visibleFraction = async (id, fraction) =>
      page.locator("#" + id).evaluate((el, fraction) => {
        const box = el.getBoundingClientRect();
        const usable =
          innerHeight - document.querySelector("header").offsetHeight;
        scrollBy(
          0,
          box.top - innerHeight + fraction * Math.min(box.height, usable),
        );
      }, fraction);
    const trail = (id) =>
      page
        .locator("#" + id)
        .evaluate((el) => Number(el.style.getPropertyValue("--trail")));
    assert.equal(
      await page.locator("#writings + #latest + #bookshelf").count(),
      1,
    );
    await page.locator('nav a[href="#work"]').click();
    await page.waitForFunction(
      () =>
        document
          .querySelector("#experience")
          .style.getPropertyValue("--wash") === "1",
    );
    assert.equal(await trail("freelance"), 0);
    await visibleFraction("freelance", 0.21);
    await page.waitForTimeout(450);
    assert.equal(await trail("freelance"), 0);
    await visibleFraction("freelance", 0.33);
    await page.waitForFunction(
      () =>
        Number(
          document
            .querySelector("#freelance")
            .style.getPropertyValue("--trail"),
        ) > 0,
    );
    for (const id of [
      "experience",
      "freelance",
      "research",
      "projects",
      "writings",
      "latest",
      "bookshelf",
    ]) {
      await visit(id);
      const rows = page.locator(
        "#" +
          id +
          " .job,#" +
          id +
          " .projectRow,#" +
          id +
          " li,#" +
          id +
          " .entry",
      );
      for (const row of await rows.all()) {
        await row.evaluate((el) => el.scrollIntoView({ block: "center" }));
        await page.waitForTimeout(70);
      }
    }
    await page.locator('nav a[href="#top"]').click();
  }
  await snapshot("home");
  assert.equal(await page.evaluate(() => window.exposedFont), false);
  assert.equal(
    await page.locator("#experience details,#projects details").count(),
    0,
  );
  assert.equal(await page.locator(".job > .stamp > svg image").count(), 6);
  assert.equal(await page.locator(".projectRow a").count(), 11);
  const paragraphs = page.locator(".workCopy p, .workCopy .pub");
  assert.equal(await paragraphs.count(), 27);
  // Scroll-triggered strokes keep running after the last row leaves the viewport.
  await page.waitForFunction(() =>
    Array.from(document.querySelectorAll(".workCopy p, .workCopy .pub")).every(
      (el) => el.offsetHeight && getComputedStyle(el).clipPath === "none",
    ),
  );
  assert.equal(
    await page.locator("#research details, #research summary").count(),
    0,
  );
  assert.equal(await page.locator("#research li").count(), 7);
  assert(await page.locator("#research .pub").isVisible());
  await fit();
  const aligned = await page.evaluate(() => {
    const tops = (selector) =>
      Array.from(document.querySelectorAll(selector), (el) =>
        Math.round(el.getBoundingClientRect().top),
      );
    const ranks = [...document.querySelectorAll(".ranks mark")].map((el) =>
      Math.round(el.getBoundingClientRect().right),
    );
    const paired = (rows) =>
      rows.slice(0, 3).every((y, i) => y === rows[i + 3]);
    return (
      new Set(ranks).size === 1 &&
      (innerWidth <= 900 || paired(tops(".papers li")))
    );
  });
  assert(aligned);
  assert.deepEqual(await page.locator(".chapter h2").allTextContents(), [
    "Experience",
    "Freelance & contracts",
    "Research",
    "Projects",
    "Writings",
  ]);
  const pageBox = await page.locator("main").boundingBox();
  assert(pageBox.width <= 800);
  assert(Math.abs(pageBox.x * 2 + pageBox.width - width) <= 1);
  if (width >= 821) {
    assert(
      await page.locator(".jobTitle").evaluateAll((titles) =>
        titles.every((title) => {
          const [name, role, date] = Array.from(title.children, (el) =>
            el.getBoundingClientRect(),
          );
          const gap = role.left - name.right;
          return (
            gap >= 6 &&
            gap <= 14 &&
            role.top < name.bottom &&
            (!date ||
              Math.abs(date.right - title.getBoundingClientRect().right) < 1)
          );
        }),
      ),
    );
  }
  assert.equal(await page.locator("#experience .job").count(), 3);
  assert.equal(await page.locator("#freelance .job").count(), 3);
  assert.equal(await page.locator(".job button, .job .workPreview").count(), 0);
  for (const id of ["experience", "freelance"]) {
    const title = page.locator("#" + id + " .job h3").first();
    await title.hover();
    const jobs = page.locator("#" + id + " .job");
    assert(
      await jobs.evaluateAll((rows) =>
        rows.every(
          (row) =>
            getComputedStyle(row, "::after").content === "none" &&
            getComputedStyle(row).opacity === "1",
        ),
      ),
    );
    await title.click();
    assert.equal(await page.locator(".workPreview:visible").count(), 0);
  }
  assert.equal(await page.locator(".projectRow .workPreview").count(), 8);
  for (const row of await page.locator(".projectRow").all()) {
    await row.evaluate((el) => el.scrollIntoView({ block: "center" }));
    const trigger = row.locator(".previewTrigger");
    await page.mouse.move(2, 2);
    await trigger.hover();
    const preview = row.locator(".workPreview");
    await preview.waitFor();
    if (await preview.locator(".benchmark").count()) {
      assert.match(await preview.innerText(), /33%[\s\S]*50%/);
    } else await preview.locator("img").evaluate((img) => img.decode());
    assert.equal(await preview.locator("svg").count(), 0);
    const bounds = await preview.boundingBox();
    assert.ok(bounds.x >= 0 && bounds.y >= 0);
    assert.ok(bounds.x + bounds.width <= page.viewportSize().width);
    assert.ok(bounds.y + bounds.height <= page.viewportSize().height);
    assert.ok(bounds.width <= 326);
    await page.keyboard.press("Escape");
    assert.equal(await page.locator(".workPreview:visible").count(), 0);
    await trigger.focus();
    await trigger.press("Enter");
    assert.equal(await trigger.getAttribute("aria-expanded"), "true");
    await page.keyboard.press("Escape");
  }
  const books = page.locator(".book");
  assert.equal(await books.count(), 20);
  assert.equal(await page.locator(".bookIndex").count(), 0);
  const shelf = page.locator(".shelf");
  await shelf.focus();
  const originX = (await shelf.boundingBox()).x;
  await shelf.press("ArrowRight");
  assert((await shelf.boundingBox()).x > originX);
  await shelf.press("Home");
  assert.equal((await shelf.boundingBox()).x, originX);
  await books.first().hover();
  assert.equal(
    await page.locator(".spineLabel").innerText(),
    await books.first().getAttribute("aria-label"),
  );
  for (const book of await books.all()) {
    await book.click();
    assert.equal(
      await page.locator("#title").innerText(),
      await book.getAttribute("aria-label"),
    );
    await page.keyboard.press("Escape");
  }
  assert.equal(await page.locator(".workHead,.jump").count(), 0);
  for (const target of ["work", "writings"]) {
    await page.locator('nav a[href="#' + target + '"]').click();
    await page.waitForSelector(
      'nav a[href="#' + target + '"][aria-current="location"]',
    );
    const header = await page.locator("header").boundingBox();
    const heading = await page
      .locator("#" + target + " h2")
      .first()
      .boundingBox();
    assert.equal(header.y, 0);
    assert(heading.y >= header.height && heading.y < header.height + 50);
    assert.equal(new URL(page.url()).pathname, "/");
    if (process.env.CAPTURE)
      await page.screenshot({
        path: process.env.CAPTURE + "/sticky" + target + width + ".png",
      });
  }
  assert.equal(await page.locator("#writings .entry").count(), 3);
  const heading = await page.locator("#writings h2 canvas").elementHandle();
  await page.setViewportSize({ width, height: 780 });
  await page.waitForTimeout(180);
  assert(await heading.evaluate((el) => el.isConnected));
  await page.setViewportSize({ width, height: 860 });
  await page.locator('a[href="/blog/why-golang-has-no-class"]').click();
  await page.waitForSelector("#heading .lettering", { state: "attached" });
  assert.equal(await page.locator("pre").count(), 3);
  await page.locator("#bookmark").click();
  await page.locator(".readingbar a").click();
  await page.waitForURL("**/#writings");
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
  await page.goto(origin + "/blog");
  await page.waitForSelector(".writingList .lettering");
  await assertNoPlaybackControls();
  await snapshot("writing");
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
