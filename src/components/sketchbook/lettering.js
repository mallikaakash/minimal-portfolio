const clamp = (x) => Math.max(0, Math.min(1, x)),
  ease = (x) => x * x * (3 - 2 * x);
let seed = 934;
function rand() {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
  return seed / 4294967296;
}
// Trace the rendered font so the last frame and the selectable text match.
// Measure once per layout, including wrapped labels and notes.
function label(el) {
  const box = el.getBoundingClientRect();
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  const letters = [];
  let duration = 0;
  while (walker.nextNode()) {
    const node = walker.currentNode;
    for (let i = 0; i < node.length; i++) {
      if (!node.data[i].trim()) continue;
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const rect = range.getBoundingClientRect();
      const weight = (0.7 + rand() * 0.6) * Math.max(1, rect.width);
      letters.push({
        start: duration,
        weight,
        x: rect.left - box.left,
        y: rect.top - box.top,
        width: rect.width,
        height: rect.height,
      });
      duration += weight;
    }
  }
  let index = 0;
  return (t) => {
    if (t >= 3.98 || !letters.length) {
      el.style.clipPath = "";
      return;
    }
    if (t <= 0) {
      el.style.clipPath = "inset(100%)";
      return;
    }
    const time = duration * t / 3.98;
    while (index && letters[index].start > time) index--;
    while (letters[index + 1]?.start <= time) index++;
    const letter = letters[index];
    const q = (time - letter.start) / letter.weight;
    const x = letter.x + q * letter.width;
    const y = letter.y;
    const bottom = y + letter.height;
    const slant = Math.sin(q * Math.PI) * letter.width * 0.24;
    el.style.clipPath =
      `polygon(-10% -30%,110% -30%,110% ${y}px,${x + slant}px ${y}px,` +
      `${x - slant}px ${bottom}px,-10% ${bottom}px)`;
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
