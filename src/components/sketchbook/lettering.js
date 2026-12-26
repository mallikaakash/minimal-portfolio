const clamp = (x) => Math.max(0, Math.min(1, x)),
  ease = (x) => x * x * (3 - 2 * x);
const alphabet = {
  A: "M0 10Q3 3 7 0L9 10M0 7L10 6",
  B: "M2 0L1 10M1 1C11 -2 11 4 2 5C13 3 11 11 1 10",
  C: "M9 2C7 -3 0 1 1 7Q2 12 10 8",
  D: "M1 0L1 10M0 1C9 -3 15 9 1 10",
  E: "M9 0L2 1L1 10L10 9M1 5L7 5",
  F: "M1 10L2 1L10 0M1 6L8 5",
  G: "M10 1C2 -3 -2 7 3 10Q9 11 9 5L5 6",
  H: "M2 0L1 10M1 6L9 4M9 0L8 10",
  I: "M1 1L10 0M6 0L4 10M0 10L10 9",
  K: "M2 0L1 10M10 0L2 6L9 10",
  L: "M2 0L1 10L10 9",
  M: "M0 10L2 0L5 7L9 0L9 10",
  O: "M6 0C0 0 -2 10 5 10C11 10 11 0 5 0",
  P: "M2 0L1 10M1 1C13 -3 12 6 2 6",
  R: "M2 1L1 10M1 1C12 -3 12 6 2 6L10 10",
  S: "M9 1C4 -2 -4 3 6 5S6 12 0 9",
  U: "M2 0Q-2 11 5 10Q10 10 9 0",
  W: "M1 0L2 10L6 3L7 10L10 0",
  a: "M8 5C7 1 0 6 1 9Q3 12 8 4Q7 11 10 9",
  b: "M2 0L1 10C2 2 12 2 8 8Q6 11 1 9",
  c: "M9 5C7 1 -2 7 2 10Q5 11 10 8",
  d: "M8 5C4 1 -2 9 2 10Q7 10 9 0L8 10",
  e: "M1 7Q8 7 8 5C7 1 -2 7 2 10Q5 11 10 8",
  f: "M10 1Q3 -2 3 5L2 12M0 6L9 5",
  g: "M8 5C5 1 -2 9 2 10Q7 10 9 4Q8 16 0 13",
  h: "M2 0L1 10C4 4 9 1 8 8Q8 11 10 9",
  i: "M5 4L4 10M5 1L5.5 1.3",
  j: "M8 4Q9 15 0 13M8 1L8 1.3",
  k: "M2 0L1 10M9 4L2 7L9 10",
  l: "M6 0Q1 10 5 10L9 9",
  m: "M1 4L1 10Q5 0 5 9Q9 0 9 10",
  n: "M1 4L1 10Q8 0 8 7Q8 11 10 9",
  o: "M6 4C0 3 -2 11 5 10Q11 9 8 5L5 4",
  p: "M2 4L1 14M2 7C11 -1 12 11 2 9",
  q: "M8 4C0 3 -2 12 4 9L9 4L8 14",
  r: "M2 4L1 10Q3 3 10 4",
  s: "M9 4C2 3 -1 6 6 7S4 11 0 9",
  t: "M5 1Q0 13 10 9M0 5L10 4",
  u: "M1 4C-1 14 7 10 9 4L9 10",
  v: "M0 4L3 10Q7 9 9 4",
  w: "M1 4L2 10L5 6Q7 14 10 4",
  x: "M1 4L9 10M9 4L1 10",
  y: "M1 4C0 11 5 12 9 4Q9 13 1 14",
  z: "M0 5L9 4L1 10L10 9",
  ".": "M5 9L5 9.5",
  ",": "M6 9L3 12",
  "'": "M5 0L3 2",
  "!": "M6 0L4 6M4 9L4 10",
  é: "M1 7Q8 7 8 5C7 1 -2 7 2 10Q5 11 10 8M4 2L8 0",
};
Object.assign(alphabet, {
  J: "M1 1L9 0M7 0Q8 14 1 9",
  N: "M1 10L2 0L8 10L9 0",
  Q: "M6 0C0 0 -2 10 5 10C11 10 11 0 5 0M6 7L10 12",
  T: "M0 1L10 0M5 1L4 10",
  V: "M0 0L4 10L10 0",
  X: "M0 0L10 10M10 0L0 10",
  Y: "M0 0L5 5L10 0M5 5L5 10",
  Z: "M1 0H9L1 10H9",
  0: "M5 0C0 0 -1 11 5 10C11 10 11 0 5 0",
  1: "M1 3L6 0L5 10M1 10H9",
  2: "M1 2C4 -2 12 0 7 5L1 10H10",
  3: "M1 1Q15 -1 4 5C13 4 9 12 0 9",
  4: "M6 0L0 7H10M7 3V10",
  5: "M9 0L2 1L1 5C12 1 11 12 1 9",
  6: "M8 0C1 2 -2 10 5 10C11 10 10 2 2 6",
  7: "M1 0H10L3 10",
  8: "M5 5C-4 1 9 -3 9 2C9 6 0 5 1 8C2 12 16 9 5 5",
  9: "M8 4C7 8 -1 6 1 2C4 -2 12 0 5 10",
  "-": "M1 6L9 5",
  "/": "M9 0L1 10",
  "’": "M5 0L2 2",
  "?": "M0 2C6 -3 13 2 6 5L5 7M5 9L5 10",
});
Object.assign(alphabet, {
  ":": "M5 4L5 4.5M5 9L5 9.5",
  "%": "M9 0L1 10M3 1C0 0 0 4 2 4C5 4 5 1 3 1M8 6C5 6 5 10 8 10C11 10 10 6 8 6",
  "&": "M10 10Q0 3 4 1C10 -2 8 4 3 6C-3 11 6 12 10 5",
  $: "M9 2C2 -1 -2 5 5 5S10 11 0 9M6 0L4 11",
});
alphabet["—"] = alphabet["–"] = alphabet["-"];
const glyphCache = new Map(),
  path = document.createElementNS("http://www.w3.org/2000/svg", "path");
function glyph(char) {
  if (glyphCache.has(char)) return glyphCache.get(char);
  const lines = [];
  for (const part of alphabet[char].split("M").slice(1)) {
    path.setAttribute("d", "M" + part);
    const len = path.getTotalLength(),
      pts = [];
    for (let k = 0; k <= 24; k++) {
      const p = path.getPointAtLength((k * len) / 24);
      pts.push([p.x, p.y]);
    }
    lines.push(pts);
  }
  glyphCache.set(char, lines);
  return lines;
}
let seed = 934;
function rand() {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
  return seed / 4294967296;
}
function label(el) {
  if ([...el.textContent].some((c) => c.trim() && !alphabet[c]))
    return () => {};
  el.querySelector(":scope > .lettering")?.remove();
  const style = getComputedStyle(el),
    size = parseFloat(style.fontSize),
    script = style.fontFamily.includes("Title"),
    big = el.matches("h1"),
    text = [];
  const box = el.getBoundingClientRect(),
    range = document.createRange(),
    walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const n = walker.currentNode;
    for (let j = 0; j < n.length; j++) {
      const ch = n.data[j];
      if (!alphabet[ch]) continue;
      range.setStart(n, j);
      range.setEnd(n, j + 1);
      const r = range.getBoundingClientRect();
      const w = r.width * (script ? 0.91 : 0.84),
        hh = size * (script ? 0.585 : 0.61),
        base =
          r.y -
          box.y +
          r.height * 0.5 +
          size * 0.325 +
          (rand() - 0.5) * size * 0.04;
      const paths = glyph(ch).map((line) =>
        line.map(([x, y]) => [
          r.x -
            box.x +
            r.width * 0.05 +
            (w * x) / 10 +
            ((script ? 0.24 : 0.04) * (10 - y) * hh) / 10,
          base - hh * (1 - y / 10),
        ]),
      );
      text.push({ paths, weight: 0.52 + rand() * 0.57 + paths.length * 0.23 });
    }
  }
  const length = text.reduce((s, e) => s + e.weight, 0),
    letters = [];
  let time = 0;
  for (const ch of text) {
    const duration = (3.98 * ch.weight) / length;
    ch.paths.forEach((points, j) =>
      letters.push({
        points,
        start: time + (duration * j) / ch.paths.length,
        duration: duration / ch.paths.length,
      }),
    );
    time += duration;
  }
  const card = document.createElement("canvas"),
    pad = Math.ceil(size * 0.28),
    width = box.width + 2 * pad,
    height = box.height + 2 * pad;
  card.className = "lettering";
  card.setAttribute("aria-hidden", "true");
  card.width = width * 2;
  card.height = height * 2;
  card.style.cssText =
    "position:absolute;left:" +
    (-pad - parseFloat(style.borderLeftWidth)) +
    "px;top:" +
    -pad +
    "px;width:" +
    width +
    "px;height:" +
    height +
    "px;pointer-events:none;z-index:1";
  el.classList.add("lettered");
  el.append(card);
  const pen = card.getContext("2d");
  pen.scale(2, 2);
  pen.translate(pad, pad);
  pen.lineCap = "round";
  pen.lineJoin = "round";
  const weight = size * (big ? 0.058 : script ? 0.066 : 0.071);
  const final = style.color.match(/\d+/g).slice(0, 3).map(Number);
  return (t) => {
    pen.clearRect(-pad, -pad, width, height);
    for (const l of letters) {
      const q = clamp((t - l.start) / l.duration);
      if (!q) break;
      let p = l.points,
        u = ease(
          clamp(
            (t - 3.98 - 0.26 * l.start - 0.18 * Math.sin(l.start * 8)) / 0.98,
          ),
        );
      pen.strokeStyle =
        "rgb(" +
        [36, 35, 44]
          .map((a, i) => Math.round(a + (final[i] - a) * u))
          .join(",") +
        ")";
      for (let i = 1; i <= Math.ceil(q * 24); i++) {
        pen.lineWidth =
          weight *
          (0.68 +
            0.27 * Math.sin(i * 0.151) +
            0.16 * Math.sin(i * 1.23 + l.start * 27));
        pen.beginPath();
        pen.moveTo(...p[i - 1]);
        pen.lineTo(...p[i]);
        pen.stroke();
      }
    }
  };
}
function decorate(svg) {
  if (svg.matches("h1 svg")) {
    return (t) => {
      let q = ease(clamp((t - 4) / 1.97));
      svg.style.clipPath =
        q === 1
          ? ""
          : "polygon(-5% 0," +
            Array.from(
              { length: 27 },
              (_, i) =>
                q * 122 -
                11 +
                Math.sin(i * 1.7) * 5 +
                Math.sin(i * 0.52) * 4 +
                "% " +
                i * 4 +
                "%",
            ).join(",") +
            ",-5% 104%)";
    };
  }
  const parts = [...svg.querySelectorAll("path,circle")].map((el) => ({
    el,
    len: el.getTotalLength(),
    delay: rand() * 0.55,
  }));
  const art =
    svg.closest(".stamp,.grid,.random,.pin,.folio,.pinArt,.art") &&
    !svg.matches(".cross");
  const pencil = svg.querySelector("image");
  const paths = [];
  if (art) {
    const id = "pigment" + Math.round(rand() * 1e8);
    const colored = svg.cloneNode(true);
    const ns = svg.namespaceURI,
      mask = document.createElementNS(ns, "mask");
    mask.id = id;
    mask.setAttribute("maskUnits", "userSpaceOnUse");
    const w = svg.viewBox.baseVal.width,
      h = svg.viewBox.baseVal.height;
    for (let j = 0; j < 12; j++) {
      let p = document.createElementNS(ns, "path"),
        y = (h * (j % 6)) / 5;
      const d =
        j % 2
          ? "M" +
            -0.1 * w +
            " " +
            y +
            "q" +
            0.4 * w +
            " " +
            -0.65 * h +
            " " +
            1.3 * w +
            " " +
            0.32 * h
          : "M" + 1.1 * w + " " + y + "l" + -1.3 * w + " " + -0.24 * h;
      p.setAttribute("d", d);
      p.style.cssText =
        "stroke:white;stroke-width:" +
        0.32 * h +
        ";fill:none;stroke-linecap:round";
      mask.append(p);
      paths.push({ p, len: 1.75 * w, delay: j * 0.119 + rand() * 0.15 });
    }
    colored
      .querySelectorAll("path,circle")
      .forEach((p) => (p.style.stroke = "none"));
    colored.setAttribute("mask", "url(#" + id + ")");
    colored.setAttribute("width", "100%");
    colored.setAttribute("height", "100%");
    svg.querySelectorAll("path,circle").forEach((p) => (p.style.fill = "none"));
    svg.prepend(mask, colored);
    if (pencil) {
      // A rough graphite pass under the full-colour cross strokes.
      pencil.style.filter = "grayscale(1) contrast(1.6)";
      svg.prepend(pencil);
    }
  }
  return (t) => {
    if (pencil) {
      const edge = 76 * clamp(t / 3.98) - 6;
      pencil.style.opacity = 0.5 * clamp(t) * clamp((6.1 - t) / 1.9);
      pencil.style.clipPath =
        "polygon(0 0," +
        Array.from(
          { length: 19 },
          (_, i) =>
            edge +
            Math.sin(i * 3.8) * 4 +
            Math.cos(i) * 2 +
            "px " +
            i * 4 +
            "px",
        ).join(",") +
        ",0 72px)";
    }
    for (const { el, len, delay } of parts) {
      const q = clamp((t - delay) / (3.98 - delay));
      el.style.strokeDasharray = q === 1 ? "" : q * len + " " + (len + 2);
      el.style.opacity = q ? 1 : 0;
    }
    for (const { p, len, delay } of paths) {
      let q = clamp((t - 3.98 - delay) / 0.8);
      p.style.strokeDasharray = q === 1 ? "" : q * len + " " + (len + 1);
      p.style.opacity = q ? 1 : 0;
    }
    svg.style.filter =
      t >= 6.36 ? "" : "grayscale(" + clamp((6.36 - t) / 2.36) + ")";
  };
}

export { label, decorate, clamp, ease };
