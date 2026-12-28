import { watercolor } from "./watercolor";
import { clamp, ease } from "./lettering";

const between = (a, b) => a + Math.random() * (b - a);
const brushTargets = new Map([
  [".job", "h3, .workCopy p"],
  [".projectRow", "h3, .workCopy p"],
  [".bulletins a", "time, span"],
  [".papers li", "strong, .pub, p"],
  [".entry", ".name, .desc"],
]);
const rowTypes = [...brushTargets.keys()];
const rowSelector = rowTypes.join(",");

// Sample each gesture once. A redraw or phone rotation must not reshuffle it.
function gesture(delay, duration) {
  const phase = between(0, Math.PI * 2);
  const frequency = between(7, 14);
  return (seconds) => {
    const q = clamp((seconds - delay) / duration);
    // Gentle accelerations and hesitations, always moving forward.
    return q + 0.042 * Math.sin(q * Math.PI) * Math.sin(phase + frequency * q);
  };
}

export function scrollInk(section) {
  const experience = section.id === "experience";
  const heading = section.querySelector("h2");
  const titleBrush = watercolor(heading.parentElement, "h2, .random");
  const guide = section.querySelector(".shelfGuide");
  const guideBrush = guide && watercolor(guide, ".intro");
  const headingClock = gesture(0, between(0.74, 1.12));
  const strokes = new WeakMap();
  let headerStart = null,
    bodyStart = null;
  let offset = 0;
  const rows = new Map();
  for (const el of section.querySelectorAll(rowSelector)) {
    const name = between(0.04, 0.14);
    const copy = name + between(0.32, 0.56);
    const type = rowTypes.find((key) => el.matches(key));
    rows.set(el, {
      el,
      brush: watercolor(el, brushTargets.get(type)),
      start: null,
      offset,
      name,
      copy,
      role: copy + between(0.16, 0.42),
      wash: gesture(copy + between(0.52, 1.05), between(0.48, 0.89)),
      accent: gesture(name + between(0.21, 0.45), between(0.64, 1.04)),
      direction: Math.random() < 0.5 ? -1 : 1,
    });
    offset += experience ? between(0.52, 0.68) : between(0.095, 0.28);
  }

  function schedule(el, row) {
    const { name = 0, copy = 0.34, role = 0.6 } = row ?? {};
    if (el === heading) return headingClock;
    if (el.matches(".chapter svg,.pinArt")) return gesture(0, between(1, 1.6));
    if (el.matches("h3,.name,.bulletins span"))
      return gesture(name, between(0.86, 1.34));
    if (el.matches(".stamp,.folio"))
      return gesture(between(0.02, 0.38), between(1.35, 2.16));
    if (el.matches(".jobTitle small"))
      return gesture(role, between(0.86, 1.32));
    if (el.matches(".period, .projectTitle small, time"))
      return gesture(between(0.31, 1.1), between(0.82, 1.3));
    if (el.matches("strong")) return gesture(name, between(0.74, 1.15));
    if (el.matches(".projectRow a,.writingLinks a"))
      return gesture(between(0.8, 1.2), 1.32);
    const second = el.matches("p + p");
    return gesture(
      copy + (second ? between(0.24, 0.56) : 0),
      between(1.43, 2.19),
    );
  }

  function bind(el, draw) {
    const row = rows.get(el.closest(rowSelector));
    const header = el === heading || !!el.closest(".chapter,.noticeTitle");
    if (!strokes.has(el)) strokes.set(el, schedule(el, row));
    const clock = strokes.get(el);
    let previous = -1;
    return (now, finish) => {
      const start = header ? headerStart : row ? row.start : bodyStart;
      const amount = finish
        ? 1
        : start === null
          ? 0
          : clock((now - start) / 1000);
      if (amount === previous) return;
      previous = amount;
      draw(6.36 * amount);
    };
  }

  function visit(now, navBottom, headingOnly = false) {
    const wasHeading = headerStart,
      wasBody = bodyStart;
    const rect = section.getBoundingClientRect();
    const visible =
      Math.min(rect.bottom, innerHeight) - Math.max(rect.top, navBottom);
    if (visible <= 0) return;
    if (headerStart === null && visible >= 24) headerStart = now;
    // A long mobile section can be taller than the usable viewport.
    const threshold = 0.3 * Math.min(rect.height, innerHeight - navBottom);
    if (bodyStart === null && !headingOnly && visible >= threshold) {
      headerStart ??= now;
      bodyStart = Math.max(now, headerStart + 185);
    }
    let changed = wasHeading !== headerStart || wasBody !== bodyStart;
    if (bodyStart === null) return changed;
    for (const row of rows.values()) {
      if (row.start !== null) continue;
      const box = row.el.getBoundingClientRect();
      if (box.top < innerHeight - 20 && box.bottom > navBottom) {
        changed = true;
        row.start = Math.max(now, bodyStart + row.offset * 1000);
      }
    }
    return changed;
  }
  function tick(now, finish = false) {
    const seconds =
      bodyStart === null ? 0 : Math.max(0, (now - bodyStart) / 1000);
    titleBrush(finish ? 1 : headerStart === null ? 0 : (now - headerStart) / 1600);
    guideBrush?.(finish ? 1 : seconds / 3.5);
    const progress = finish ? 1 : clamp(seconds / 2.65);
    section.style.setProperty(
      "--wash",
      finish ? 1 : clamp((seconds - 1.1) / 1.5),
    );
    section.style.setProperty("--trail", finish ? 1 : clamp(seconds / 1.52));
    section.style.setProperty(
      "--tint",
      finish ? 1 : clamp((seconds - 0.5) / 1.4),
    );
    section.style.setProperty("--writing-progress", progress);
    let active =
      (headerStart !== null && now - headerStart < 1650) ||
      (bodyStart !== null && seconds < 3.65);
    let pending = bodyStart === null;
    for (const row of rows.values()) {
      if (row.start === null) pending = true;
      const time = row.start === null ? 0 : (now - row.start) / 1000;
      if (row.start !== null && time < 3.55) active = true;
      row.brush(finish ? 1 : time / 3.5);
      if (experience) {
        const trail = finish ? 1 : ease(clamp((time - 0.16) / 0.58));
        row.el.style.setProperty("--trail", trail);
      }
      const sweep = finish ? 1 : row.accent(time);
      row.el.style.setProperty("--wash", finish ? 1 : ease(row.wash(time)));
      row.el.style.setProperty(
        "--writing-progress",
        finish ? 1 : clamp(time / 0.96),
      );
      row.el.style.setProperty("--sweep", sweep);
      row.el.style.setProperty("--glint", Math.sin(sweep * Math.PI) * 0.72);
      row.el.style.setProperty(
        "--tilt",
        row.direction *
          Math.sin(sweep * Math.PI * 2) *
          Math.sin(sweep * Math.PI) *
          5 +
          "deg",
      );
    }
    return { active: !finish && active, done: finish || (!active && !pending) };
  }
  function reset() {
    headerStart = bodyStart = null;
    for (const row of rows.values()) row.start = null;
  }
  return {
    bind,
    visit,
    tick,
    reset,
    get started() {
      return bodyStart !== null;
    },
    elapsed(now) {
      return bodyStart === null ? 0 : Math.max(0, (now - bodyStart) / 1000);
    },
  };
}
