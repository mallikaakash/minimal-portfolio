import { label, decorate, clamp } from "./lettering";
export function mount(root, _original, signal) {
  const $ = (s) => root.querySelector(s);
  const reader = $("#reader"),
    reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let saved = "",
    raf,
    resize;
  try {
    saved = localStorage.getItem("am-notebook") || "";
  } catch {}
  let writers = [];
  function measure() {
    root.classList.add("measure");
    writers = Array.from(root.querySelectorAll(".write"), label);
    root.classList.remove("measure");
  }
  measure();
  const art = Array.from(root.querySelectorAll("h1 svg"), decorate);
  let clock;
  if (reader) {
    const button = $("#bookmark");
    function update() {
      button.textContent =
        saved === reader.dataset.slug ? "Remove bookmark" : "Bookmark";
    }
    button.onclick = () => {
      saved = saved === reader.dataset.slug ? "" : reader.dataset.slug;
      try {
        localStorage.setItem("am-notebook", saved);
      } catch {}
      update();
    };
    update();
    function progress() {
      $("#progress").style.width =
        100 *
          clamp(
            scrollY /
              Math.max(1, document.documentElement.scrollHeight - innerHeight),
          ) +
        "%";
    }
    window.addEventListener("scroll", progress, { passive: true, signal });
    progress();
  } else {
    $("#replay").hidden = reduce;
    const resume = $("#resume");
    if (
      saved &&
      Array.from(root.querySelectorAll(".entry")).some(
        (a) => a.pathname === "/blog/" + saved,
      )
    ) {
      resume.hidden = false;
      resume.href = "/blog/" + saved;
    }
    $("#replay").onclick = () => play(false);
    $("#skip").onclick = () => play(true);
  }
  function loop(now) {
    const t = (now - clock) / 360;
    writers.forEach((f) => f(t));
    art.forEach((f) => f(t));
    root.style.setProperty("--writing-progress", String(clamp(t / 3.98)));
    const done = t >= 6.36;
    if (!reader) {
      $("#skip").hidden = done;
      $("#replay").hidden = reduce || !done;
    }
    if (!done) raf = requestAnimationFrame(loop);
  }
  function play(instant) {
    cancelAnimationFrame(raf);
    clock = performance.now() - (instant || reduce ? 2400 : 0);
    loop(performance.now());
  }
  play(false);
  // Phone toolbars change the viewport height without reflowing the text.
  let layoutWidth = root.clientWidth;
  window.addEventListener(
    "resize",
    () => {
      if (layoutWidth === root.clientWidth) return;
      layoutWidth = root.clientWidth;
      clearTimeout(resize);
      resize = setTimeout(() => {
        measure();
        play(true);
      }, 100);
    },
    { signal },
  );
  window.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Escape") {
        if (reader) location.assign("/#writings");
        else play(true);
      }
    },
    { signal },
  );
  signal.addEventListener(
    "abort",
    () => {
      clearTimeout(resize);
      cancelAnimationFrame(raf);
    },
    { once: true },
  );
}
