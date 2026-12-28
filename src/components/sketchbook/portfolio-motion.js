import { watercolor } from "./watercolor";
import { paths, mountSticker } from "./tree-shelf";
import { resumePreview } from "./resume-preview";
import { previews } from "./preview-motion";
import { createArt } from "./art";
import { label, decorate, clamp } from "./lettering";
import { scrollInk } from "./scroll-ink";
import { books } from "@/content/sample-books";
export function mount(root, original, signal) {
  const $ = (s) => root.querySelector(s);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const shelf = $(".shelf"),
    shelfArt = $(".tree"),
    wash = $(".wash");

  let start,
    frame,
    finished = false,
    deskPaint,
    bookPaint,
    last = 0;

  const { studio, draw } = createArt(
    $("#about canvas"),
    original,
    shelfArt,
    wash,
    paths,
  );
  const roots = [
    $("#about"),
    $("#projects"),
    $("#bookshelf"),
    $("#experience"),
    $("#latest"),
    $("#writings"),
    $("#research"),
    $("#freelance"),
  ];
  const scenes = [],
    drawings = [];
  const scrollOrder = [3, 7, 6, 1, 5, 4, 2];
  const ink = roots.map((section, i) => (i ? scrollInk(section) : null));
  const active = new Set(),
    complete = new Set();
  const bind = (i, el, draw) => (i ? ink[i].bind(el, draw) : draw);
  function compose() {
    root.classList.add("measure");
    const selectors = [
      "header .logo,header nav a,.note,.hi,h1,.role,.resume",
      "#projects h2,#projects h3,.previewHint,.projectTitle small",
      "#bookshelf h2,#bookshelf .intro,.random",
      "#experience :is(h2,h3)",
      "#latest h2,.bulletins time,.bulletins span",
      "#writings h2,.writingList .name,.writingLinks a",
      "#research h2,.papers h3",
      "#freelance :is(h2,h3,small,.period)",
    ];
    selectors.forEach((sel, i) => {
      scenes[i] = Array.from(root.querySelectorAll(sel), (el) =>
        bind(i, el, label(el)),
      );
      // Use the same handwritten type throughout the longer passages. Trace one
      // line at a time without redrawing thousands of paths on every frame.
      for (const el of roots[i].querySelectorAll(
        ".workCopy p, .workCopy strong, .workCopy small, .projectRow a, .pub" +
          ", #about article p, #experience .jobTitle small, #experience .period",
      )) {
        const height = parseFloat(getComputedStyle(el).lineHeight);
        const count = Math.max(1, Math.round(el.offsetHeight / height));
        scenes[i].push(
          bind(i, el, (t) => {
            const progress = clamp(t / 3.98) * count;
            const y = Math.floor(progress) * height;
            const x = (progress % 1) * 100;
            el.style.clipPath =
              progress >= count
                ? ""
                : `polygon(-2% -5%,102% -5%,102% ${y}px,${x}% ${y}px,${x}% ${y + height}px,-2% ${y + height}px)`;
          }),
        );
      }
    });
    root.classList.remove("measure");
  }
  function prepare() {
    compose();
    [
      "header svg,#about svg",
      "#projects svg",
      "#bookshelf svg",
      "#experience svg",
      "#latest svg",
      "#writings svg",
      "#research svg",
      "#freelance svg",
    ].forEach((sel, i) => {
      drawings[i] = Array.from(root.querySelectorAll(sel))
        .filter((el) => !el.closest(".workPreview"))
        .map((el) => bind(i, el, decorate(el)));
    });
  }
  const washIntro = reduce ? null : watercolor($("#about article"), ".role, p");
  function hero(t) {
    washIntro?.(t / 6.36);
    for (const f of scenes[0]) f(t);
    for (const f of drawings[0]) f(t);
    if (t < 6.36) deskPaint(t);
    else draw(t - 6.36);
    $("main").style.setProperty("--accentReveal", clamp((t - 4) / 2.1));
  }
  function sectionFrame(i, now, finish = false) {
    const state = ink[i].tick(now, finish);
    for (const f of scenes[i]) f(now, finish);
    for (const f of drawings[i]) f(now, finish);
    if (i === 2) {
      const t = finish ? 6.4 : ink[i].elapsed(now);
      let done = t >= 6.36;
      shelfArt.style.opacity = done ? "1" : "0";
      wash.hidden = done;
      if (t > 0 && !done) {
        if (!bookPaint) bookPaint = studio(true);
        bookPaint(t);
      }
    }
    if (i === 2 && !finish && ink[i].started && ink[i].elapsed(now) < 6.36)
      return;
    if (state.done) complete.add(i);
    if (!state.active) active.delete(i);
  }
  function render(t) {
    if (!finished) {
      hero(t);
      if (t >= 6.36) finished = true;
    } else if ($("figure").getBoundingClientRect().bottom > 0) draw(t - 6.36);
  }
  function visit() {
    if (reduce || scrollY <= 0) return;
    const now = performance.now();
    const navBottom = $("header").getBoundingClientRect().bottom;
    // A jump directly to one section should not play the entire next one.
    const anchor =
      location.hash === "#work"
        ? $("#experience")
        : document.getElementById(location.hash.slice(1));
    const landed =
      anchor &&
      Math.abs(anchor.getBoundingClientRect().top - navBottom - 16) < 2;
    for (const i of scrollOrder) {
      if (complete.has(i)) continue;
      if (ink[i].visit(now, navBottom, landed && roots[i] !== anchor))
        active.add(i);
    }
  }
  // The contribution graph can already be visible on a tall first screen.
  let graphStart, graphBrush;
  if (!reduce) {
    const graph = $(".activityHeader");
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      graphStart = performance.now();
      graphBrush = watercolor(graph, "a, :scope > span");
    });
    observer.observe(graph);
    signal.addEventListener("abort", () => observer.disconnect(), { once: true });
  }
  function scrollPaint(now) {
    if (graphBrush) {
      const t = (now - graphStart) / 2400;
      graphBrush(t);
      if (t >= 1) graphBrush = null;
    }
    for (const i of active) sectionFrame(i, now);
  }
  function loop(now) {
    if (now - last >= 32) {
      last = now;
      render((now - start) / 1000);
      scrollPaint(now);
    }
    frame = requestAnimationFrame(loop);
  }
  function finishIntro() {
    if (!finished) {
      finished = true;
      start = performance.now() - 6400;
      hero(6.4);
    }
    for (const i of scrollOrder) {
      if (reduce || (active.has(i) && ink[i].started))
        sectionFrame(i, performance.now(), true);
    }
  }
  function play() {
    cancelAnimationFrame(frame);
    scrollTo(0, 0);
    finished = false;
    active.clear();
    complete.clear();
    for (const i of scrollOrder) ink[i].reset();
    start = performance.now();
    last = 0;
    hero(0);
    for (const i of scrollOrder) sectionFrame(i, start);
    scrollPaint(start);
    frame = requestAnimationFrame(loop);
  }
  function completeShelf() {
    if (!complete.has(2)) sectionFrame(2, performance.now(), true);
  }
  $("#bookshelf").addEventListener("focusin", completeShelf, { signal });
  $("#bookshelf").addEventListener("pointerdown", completeShelf, { signal });
  let noteTick,
    notes = [];
  function noteLabels() {
    root.classList.add("measure");
    notes = Array.from(
      root.querySelectorAll(
        "#number,#title,#author,#story,#thought,.browse button",
      ),
      label,
    );
    root.classList.remove("measure");
  }
  function inkNote() {
    cancelAnimationFrame(noteTick);
    noteLabels();
    const begin = performance.now();
    function tick(now) {
      const t = reduce ? 7 : (now - begin) / 1000;
      notes.forEach((f) => f(t));
      if (t < 6.36 && $("dialog[aria-labelledby=title]").open)
        noteTick = requestAnimationFrame(tick);
    }
    tick(begin);
  }
  const resume = $("#resume");
  try {
    const saved = localStorage.getItem("am-notebook");
    const entry = Array.from(root.querySelectorAll(".entry")).find(
      (a) => a.pathname === "/blog/" + saved,
    );
    if (entry) {
      resume.href = entry.href;
      resume.hidden = false;
    }
  } catch {}
  const navLinks = [...root.querySelectorAll('header nav a[href^="#"]')];
  function updateNav() {
    const id =
      ["latest", "writings", "work"].find(
        (id) =>
          document.getElementById(id).getBoundingClientRect().top <
          Math.max(innerHeight * 0.35, $("header").offsetHeight + 40),
      ) || "top";
    navLinks.forEach((a) => {
      const current = a.hash === "#" + id;
      a.classList.toggle("chosen", current);
      if (current) a.setAttribute("aria-current", "location");
      else a.removeAttribute("aria-current");
    });
    $("header").classList.toggle("scrolled", scrollY > 4);
  }
  window.addEventListener("scroll", updateNav, { passive: true, signal });
  updateNav();

  let resizeTimer,
    ready = false;
  // Phone toolbars change the viewport height without reflowing the text.
  let layoutWidth = root.clientWidth;
  window.addEventListener(
    "resize",
    () => {
      if (layoutWidth === root.clientWidth) return;
      layoutWidth = root.clientWidth;
      if (!ready) return;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        compose();
        const now = performance.now();
        hero(finished ? 7 : (now - start) / 1000);
        visit();
        for (const i of scrollOrder) sectionFrame(i, now, complete.has(i));
        if ($("dialog[aria-labelledby=title]").open) {
          noteLabels();
          notes.forEach((f) => f(7));
        }
      }, 100);
    },
    { signal },
  );
  prepare();
  function bindReadingOptions() {
    const buttons = root.querySelectorAll(".typeOptions button");
    const sync = () => buttons.forEach((button) =>
      button.setAttribute("aria-pressed", String(button.dataset.font === root.dataset.reading)),
    );
    sync();
    for (const button of buttons) {
      button.addEventListener("click", () => {
        if (root.dataset.reading === button.dataset.font) return;
        // Keep the nearest visible entry steady when the new font reflows text.
        const anchor = Array.from(root.querySelectorAll(
          "#experience, #experience .job, #freelance, #research, #projects, #writings, #latest, #bookshelf",
        )).reverse().find((el) => el.getBoundingClientRect().top < 120);
        const top = anchor?.getBoundingClientRect().top;
        root.dataset.reading = button.dataset.font;
        const url = new URL(location.href);
        url.searchParams.set("type", root.dataset.reading);
        history.replaceState(history.state, "", url);
        sync();
        compose();
        if (anchor)
          scrollBy({ top: anchor.getBoundingClientRect().top - top, behavior: "instant" });
        const now = performance.now();
        hero(finished ? 7 : (now - start) / 1000);
        for (const i of scrollOrder) sectionFrame(i, now, complete.has(i));
        visit();
      }, { signal });
    }
  }
  bindReadingOptions();
  previews(root, signal);
  resumePreview(root, signal);
  if (!reduce) deskPaint = studio(false);
  ready = true;
  const target = [$("#top"), $("#work"), ...roots].find(
    (el) => "#" + el.id === location.hash,
  );
  if (reduce) {
    finishIntro();
    target?.scrollIntoView();
  } else if (target || scrollY > 0) {
    // Deep links leave skipped sections pending for the return scroll.
    for (const i of scrollOrder) sectionFrame(i, performance.now());
    finishIntro();
    target?.scrollIntoView();
    visit();
    frame = requestAnimationFrame(loop);
  } else {
    play();
  }
  updateNav();
  window.addEventListener("scroll", visit, { passive: true, signal });
  window.addEventListener("resize", visit, { passive: true, signal });
  root.addEventListener(
    "focusin",
    (event) => {
      if (!event.target.matches(":focus-visible")) return;
      const i = scrollOrder.find((i) => roots[i].contains(event.target));
      if (i !== undefined && !complete.has(i))
        sectionFrame(i, performance.now(), true);
    },
    { signal },
  );
  const dialog = $("dialog[aria-labelledby=title]"),
    motion = matchMedia("(prefers-reduced-motion: reduce)");

  let current = -1;
  function read(i) {
    current = (i + books.length) % books.length;
    const [title, author, story, thought, color] = books[current];
    $("#title").textContent = title;
    $("#author").textContent = author;
    $("#story").textContent = story;
    $("#thought").textContent = thought;
    $("#number").textContent =
      "Sample note  " +
      String(current + 1).padStart(2, "0") +
      " / " +
      books.length;
    dialog.style.setProperty(
      "--accent",
      parseInt(color.slice(1, 3), 16) > 175 ? "#81511e" : color,
    );
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    inkNote();
    if (!motion.matches)
      $("#page").animate(
        [
          { opacity: 0, transform: "translateY(8px) rotate(-1deg)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 260 },
      );
  }
  const clearSpine = mountSticker(shelf, shelfArt, books, read, signal);
  dialog.onclose = () => {
    clearSpine();
    if (!keyboard) document.activeElement.blur();
  };
  let keyboard = false;
  document.addEventListener("keydown", () => (keyboard = true), { signal });
  document.addEventListener("pointerdown", () => (keyboard = false), {
    signal,
  });
  $("#close").onclick = () => dialog.close();
  dialog.onclick = (e) => {
    if (e.target === dialog) dialog.close();
  };
  $("#previous").onclick = () => read(current - 1);
  $("#next").onclick = () => read(current + 1);
  dialog.onkeydown = (e) => {
    if (e.key === "ArrowLeft") read(current - 1);
    if (e.key === "ArrowRight") read(current + 1);
  };
  $(".random").onclick = () =>
    read(
      current < 0
        ? Math.floor(Math.random() * books.length)
        : current + 1 + Math.floor(Math.random() * (books.length - 1)),
    );
  signal.addEventListener(
    "abort",
    () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(noteTick);
      clearTimeout(resizeTimer);
    },
    { once: true },
  );
}
