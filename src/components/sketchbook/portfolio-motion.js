import { createArt } from "./art";
import { label, decorate, clamp } from "./lettering";
import { books } from "@/content/sample-books";
export function mount(root, original, signal) {
  const $ = (s) => root.querySelector(s);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const shelf = $(".shelf"),
    shelfArt = shelf.querySelector("img"),
    wash = document.createElement("canvas");
  wash.style.cssText =
    "position:absolute;inset:0;pointer-events:none;z-index:5";
  shelf.append(wash);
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
  );
  const timers = Array(7).fill(null),
    scenes = [],
    roots = [
      $("#about"),
      $("#projects"),
      $("#bookshelf"),
      $("#experience"),
      $("#latest"),
      $(".workHead"),
      $("#research"),
    ];
  const drawings = [];
  function compose() {
    root.classList.add("measure");
    const selectors = [
      "header .logo,header nav a,.note,#again,.hi,h1,.role,article p,.resume",
      "#projects h2,#projects summary h3,#projects summary small",
      "#bookshelf h2,#bookshelf .intro,.random,footer a",
      "#experience h2,.kind,.track summary h3,.track summary small,.track time",
      "#latest h2,.bulletins time,.bulletins span",
      ".workHead h2,.jump a",
      "#research h2,.papers h3,.papers span,.pub,.papers small",
    ];
    selectors.forEach((sel, i) => {
      scenes[i] = Array.from(root.querySelectorAll(sel), label);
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
      ".workHead svg",
      "#research svg",
    ].forEach((sel, i) => {
      drawings[i] = Array.from(root.querySelectorAll(sel), decorate);
    });
  }
  function sectionFrame(i, t) {
    if (i === 4) roots[i].style.setProperty("--tint", clamp((t - 3.98) / 2.1));
    if (i === 3) roots[i].style.setProperty("--trail", clamp(t / 3.8));
    for (const f of scenes[i]) f(t);
    for (const f of drawings[i]) f(t);
    if (i === 0) {
      if (t < 6.36) deskPaint(t);
      else draw(t - 6.36);
      $("main").style.setProperty("--accentReveal", clamp((t - 4) / 2.1));
    }
    if (i === 2) {
      let done = t >= 6.36;
      shelfArt.style.opacity = done ? "1" : "0";
      wash.hidden = done;
      shelf.classList.toggle("developing", !done);
      if (t > 0 && !done) {
        if (!bookPaint) bookPaint = studio(true);
        bookPaint(t);
      }
    }
  }
  function render(t) {
    if (!finished) {
      sectionFrame(0, t);
      if (t >= 6.36) finished = true;
    } else if ($("figure").getBoundingClientRect().bottom > 0) draw(t - 6.36);
  }
  function scrollPaint(now) {
    for (const i of [4, 5, 3, 1, 6, 2]) {
      if (timers[i] === -1) continue;
      if (timers[i] === null) {
        const rect = roots[i].getBoundingClientRect();
        if (rect.top >= innerHeight - 20) continue;
        timers[i] = now;
      }
      const t = (now - timers[i]) / 1000;
      sectionFrame(i, t);
      if (t >= 6.36) timers[i] = -1;
    }
    $("#skip").hidden =
      finished && !timers.some((v, i) => i && v !== null && v !== -1);
  }
  function loop(now) {
    if (now - last >= 32) {
      last = now;
      render((now - start) / 1000);
      scrollPaint(now);
    }
    frame = requestAnimationFrame(loop);
  }
  function skip() {
    finished = true;
    timers.fill(-1);
    for (let i = 0; i < 7; i++) sectionFrame(i, 6.4);
    $("#skip").hidden = true;
  }
  function play() {
    cancelAnimationFrame(frame);
    scrollTo(0, 0);
    finished = false;
    timers.fill(null);
    start = performance.now();
    last = 0;
    for (let i = 0; i < 7; i++) sectionFrame(i, 0);
    scrollPaint(start);
    frame = requestAnimationFrame(loop);
  }
  if (reduce) $("#again").hidden = true;
  else $("#again").onclick = play;
  $("#skip").onclick = skip;
  function completeShelf() {
    if (timers[2] !== -1) {
      sectionFrame(2, 6.4);
      timers[2] = -1;
    }
  }
  shelf.addEventListener("focusin", completeShelf);
  shelf.addEventListener("pointerdown", completeShelf);
  $(".random").addEventListener("click", completeShelf);
  let noteTick,
    notes = [];
  function noteLabels() {
    root.classList.add("measure");
    notes = Array.from(
      root.querySelectorAll(
        "#number,#title,#author,#story,#thought,#sign,.browse button",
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
      if (t < 6.36 && $("dialog").open) noteTick = requestAnimationFrame(tick);
    }
    tick(begin);
  }
  const workNotes = [...root.querySelectorAll("#work details")];
  const noteWidths = new WeakMap();
  function unfold(d, force = false) {
    if (!d.open) return;
    const paper = d.querySelector(".paper");
    const width = paper.getBoundingClientRect().width;
    if (!force && noteWidths.get(d) === width) return;
    for (const el of paper.querySelectorAll("p,small,b,a")) label(el)(7);
    noteWidths.set(d, width);
  }
  for (const d of workNotes) {
    const summary = d.querySelector("summary");
    d.addEventListener("toggle", () => unfold(d));
    summary.addEventListener("click", (event) => {
      event.preventDefault();
      const opening = !d.open;
      const before = summary.getBoundingClientRect().top;
      const other = workNotes.find((note) => note !== d && note.open);
      if (other) other.open = false;
      d.open = opening;
      if (!opening) return;
      const i = d.closest("#projects") ? 1 : d.closest("#research") ? 6 : 3;
      if (timers[i] !== -1) {
        sectionFrame(i, 7);
        timers[i] = -1;
      }
      unfold(d);
      const after = summary.getBoundingClientRect().top;
      if (other && after < before - 1)
        window.scrollBy({ top: after - before, behavior: "instant" });
      if (summary.getBoundingClientRect().bottom > innerHeight - 100)
        summary.scrollIntoView({ block: "start", behavior: "instant" });
    });
  }
  const navLinks = [...root.querySelectorAll('header nav a[href^="#"]')];
  function updateNav() {
    const id =
      ["work", "latest"].find(
        (id) =>
          document.getElementById(id).getBoundingClientRect().top <
          innerHeight * 0.35,
      ) || "top";
    navLinks.forEach((a) => a.classList.toggle("chosen", a.hash === "#" + id));
  }
  window.addEventListener("scroll", updateNav, { passive: true, signal });
  updateNav();

  let resizeTimer,
    ready = false;
  window.addEventListener(
    "resize",
    () => {
      if (!ready) return;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        compose();
        root.querySelectorAll("details[open]").forEach((d) => unfold(d, true));
        for (let i = 0; i < 7; i++)
          sectionFrame(
            i,
            i === 0
              ? finished
                ? 7
                : (performance.now() - start) / 1000
              : timers[i] === -1
                ? 7
                : timers[i] === null
                  ? 0
                  : (performance.now() - timers[i]) / 1000,
          );
        if ($("dialog").open) {
          noteLabels();
          notes.forEach((f) => f(7));
        }
      }, 100);
    },
    { signal },
  );
  prepare();
  if (!reduce) deskPaint = studio(false);
  $("main").style.visibility = "visible";
  ready = true;
  function restoreAnchor() {
    skip();
    document.getElementById(location.hash.slice(1))?.scrollIntoView();
    if (!reduce) {
      start = performance.now() - 6400;
      frame = requestAnimationFrame(loop);
    }
  }
  if (["#work", "#latest", "#top"].includes(location.hash)) restoreAnchor();
  else if (reduce) {
    skip();
    $("#again").hidden = true;
  } else play();
  const dialog = $("dialog"),
    motion = matchMedia("(prefers-reduced-motion: reduce)");
  shelf.style.setProperty("--art", 'url("/sketchbook/shelf.png")');
  let current = -1;
  function read(i) {
    current = (i + books.length) % books.length;
    const [title, author, story, thought, color] = books[current];
    $("#title").textContent = title;
    $("#author").textContent = author;
    $("#story").textContent = story;
    $("#thought").textContent = thought;
    $("#number").textContent = "Sample note  0" + (current + 1) + " / 06";
    $("#sign").textContent = [
      "Arrakis",
      "The river",
      "Bag End",
      "Oceania",
      "B-612",
      "Geneva",
    ][current];
    dialog.style.setProperty("--accent", color);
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
  books.forEach(([title, , , , , x, y, end, shape], i) => {
    const button = document.createElement("button");
    button.className = "book";
    button.setAttribute("aria-label", title);
    button.setAttribute("aria-haspopup", "dialog");
    const w = end - x,
      h = 626 - y;
    button.style.cssText =
      "--x:" +
      x / 19.83 +
      "%;--y:" +
      y / 7.93 +
      "%;--w:" +
      w / 19.83 +
      "%;--shape:polygon(" +
      shape +
      ");--size:" +
      198300 / w +
      "% " +
      79300 / h +
      "%;--pos:" +
      (x * 100) / (1983 - w) +
      "% " +
      (y * 100) / (793 - h) +
      "%";
    button.onpointerenter = (e) => {
      if (e.pointerType === "mouse") button.classList.add("raised");
    };
    button.onpointerleave = () => button.classList.remove("raised");
    button.onclick = () => {
      button.classList.add("raised");
      read(i);
    };
    shelf.append(button);
  });
  dialog.onclose = () => {
    root
      .querySelectorAll(".raised")
      .forEach((b) => b.classList.remove("raised"));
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
        ? Math.floor(Math.random() * 6)
        : current + 1 + Math.floor(Math.random() * 5),
    );
  $(".cat").onclick = (e) => {
    const c = e.currentTarget;
    c.classList.remove("sleep");
    void c.offsetWidth;
    c.classList.add("sleep");
  };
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
