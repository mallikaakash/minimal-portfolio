import { brushPaint } from "./portrait-paint";
import { hits } from "./tree-shelf";

// The exposed edges of the boards in the 420 × 1024 sticker, in drawing order.
const joinery = [
  "M24 29L32 22 232 201 220 215Z M24 29L60 97 211 226",
  "M319 101L327 109 151 319 141 307Z M327 109L311 160 234 248 217 251",
  "M39 217L47 209 234 377 225 390Z",
  "M321 282L330 289 161 480 151 470Z",
  "M54 392L62 384 250 547 241 557Z",
  "M326 452L335 461 174 640 164 629Z",
  "M67 555L75 546 254 699 245 710Z",
  "M331 611L340 620 181 789 171 779Z",
  "M79 708L86 695 260 841 251 853Z",
  "M111 147L116 213 M234 248L237 311 M121 299L124 343 M240 395L243 452 M132 460L133 482",
  "M42 857L368 848 362 858 52 868 60 980 357 970 351 859 M42 857L51 990 369 979 362 857",
  "M202 865L205 976 M210 864L214 975 M42 857L63 806 M368 848L398 843 395 799 379 756 350 757",
  "M255 726L336 720 353 766 211 774 M64 790L81 748 126 746 M64 812L203 806 206 845 60 851Z",
  "M220 900Q255 855 315 883Q361 906 337 945Q294 975 242 954Q217 944 220 900 M289 950Q245 962 313 998Q370 1031 387 972",
];
export function shelfOutlines(paths, trace, random) {
  joinery.forEach((path, i) => {
    const start = (i % 5) * 0.14 + random() * 0.2;
    trace(start, 1.05 + random() * 0.47, path, 1.85, 0.94, "#233044", 0.55);
    trace(start + 0.17, 1.25, path, 0.7, 0.37, "#52463c", 1.35);
  });
  paths.forEach((path, i) => {
    const start = 0.56 + (i % 4) * 0.22 + random() * 0.45;
    trace(start, 0.92 + random() * 0.55, path, 1.42, 0.96, "#202d40", 0.55);
  });
  for (let i = 0; i < 6; i++) {
    const y = 881 + 16 * i;
    trace(
      1.23 + i * 0.13,
      0.74,
      `M61 ${y}l140 -3`,
      1.25,
      0.86,
      "#243243",
      0.45,
    );
  }
}

// Recover small print and bevels from local contrast. Keep the shadows
// translucent, with one restrained direction of hatching on the walnut.
export function shelfDetail(raw, w, h) {
  const tone = new Float32Array(w * h);
  for (let i = 0; i < tone.length; i++) {
    const k = 4 * i;
    tone[i] =
      raw[k + 3] < 190
        ? 255
        : raw[k] * 0.3 + raw[k + 1] * 0.56 + raw[k + 2] * 0.14;
  }
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  const layer = ctx.createImageData(w, h);
  for (let y = 1; y < h - 1; y++)
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x,
        k = i * 4;
      if (raw[k + 3] < 190) continue;
      const edge = Math.hypot(
        tone[i + 1] - tone[i - 1],
        tone[i + w] - tone[i - w],
      );
      const dark = (255 - tone[i]) / 255;
      const grain = Math.max(0, Math.cos((x + 0.64 * y) * 1.4)) ** 4;
      layer.data.set(
        [
          35,
          46,
          64,
          Math.min(
            202,
            Math.max(0, edge - 13) * 0.78 + dark * dark * (40 + 46 * grain),
          ),
        ],
        k,
      );
    }
  ctx.putImageData(layer, 0, 0);
  return canvas;
}

export function shelfPaint(w, h) {
  // First drag the bristles down the individual spines, alternating ends.
  const marks = hits.map(({ x, y, w: length, h: width, angle }, i) => {
    const half = length * (i % 2 ? 0.51 : -0.51);
    const dx = half * Math.cos(angle),
      dy = half * Math.sin(angle);
    return [
      (i % 5) * 0.23 + Math.random() * 0.23,
      0.22 + Math.random() * 0.21,
      width * 1.45,
      x - dx,
      y - dy,
      x,
      y,
      x + dx,
      y + dy,
    ];
  });
  // Return along the timber and across the inset cabinet in wider washes.
  const washes = [
    [0.68, 0.52, 125, 5, 10, 164, 110, 246, 218],
    [1.11, 0.42, 145, 351, 86, 170, 285, 115, 359],
    [1.39, 0.45, 144, 4, 158, 107, 291, 248, 409],
    [0.88, 0.5, 121, 343, 245, 242, 359, 128, 472],
    [1.32, 0.42, 149, 36, 327, 151, 423, 245, 572],
    [1.58, 0.46, 149, 355, 384, 215, 530, 132, 649],
    [0.9, 0.48, 138, 28, 489, 163, 603, 245, 706],
    [1.2, 0.54, 151, 384, 522, 260, 672, 159, 800],
    [1.64, 0.45, 150, 37, 639, 133, 747, 269, 847],
    [1.39, 0.5, 149, 413, 782, 244, 795, 24, 821],
    [1.76, 0.49, 162, 12, 943, 245, 944, 404, 938],
    [1.87, 0.45, 113, 403, 987, 215, 960, 29, 979],
    [1.73, 0.54, 120, 402, 854, 234, 887, 9, 877],
  ];
  return brushPaint(w, h, marks, washes, Math.random);
}
