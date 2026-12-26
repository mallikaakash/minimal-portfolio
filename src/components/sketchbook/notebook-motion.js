import { createArt } from "./art";
import { label, decorate, clamp } from "./lettering";
export function mount(root, original, signal) {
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
  let paint,
    draw,
    art = [],
    clock,
    done;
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
    const scene = createArt($("#desk"), original);
    draw = scene.draw;
    if (!reduce) paint = scene.studio(false);
    art = Array.from(root.querySelectorAll("#spread svg"), decorate);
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
    const t = (now - clock) / 1000;
    if (!done) {
      writers.forEach((f) => f(t));
      art.forEach((f) => f(t));
      if (!reader) {
        $(".ribbon").style.opacity = clamp((t - 3.98) / 1.8);
        $("#skip").hidden = t >= 6.36;
      }
      done = t >= 6.36;
    }
    if (!reader) {
      if (done) draw(t - 6.36);
      else paint(t);
    }
    if (!reduce && (!reader || !done)) raf = requestAnimationFrame(loop);
  }
  function play(instant) {
    cancelAnimationFrame(raf);
    done = false;
    clock = performance.now() - (instant || reduce ? 6400 : 0);
    loop(performance.now());
  }
  play(false);
  window.addEventListener(
    "resize",
    () => {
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
        if (reader) location.assign("/blog");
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
