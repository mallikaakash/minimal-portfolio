// Coordinates follow the original 1312 × 1199 desk illustration.
// Each gesture stores its start, duration, brush width and quadratic path.
const marks = [
  // Follow the curls, flick back against the grain, then fill the crown.
  [0, 0.39, 126, 735, 94, 465, 122, 305, 393],
  [0.24, 0.26, 92, 298, 420, 438, 276, 581, 234],
  [0.46, 0.38, 161, 401, 386, 688, 332, 807, 83],
  [0.13, 0.29, 112, 732, 177, 929, 198, 1004, 366],
  [0.57, 0.31, 87, 918, 473, 876, 248, 708, 185],
  [0.88, 0.32, 155, 526, 123, 724, -24, 831, 201],
  // Cheeks and ears. The return stroke starts before the first one lifts.
  [0.19, 0.31, 85, 445, 493, 540, 589, 723, 593],
  [0.46, 0.31, 114, 821, 480, 639, 428, 480, 556],
  [0.8, 0.23, 69, 448, 582, 552, 659, 762, 603],
  [1.04, 0.29, 123, 795, 287, 675, 415, 583, 477],
  // Wash the sleeves in opposing directions, then pick out the folds.
  [0.05, 0.33, 119, 585, 780, 419, 613, 264, 840],
  [0.33, 0.26, 78, 323, 898, 382, 716, 531, 726],
  [0.53, 0.32, 148, 863, 641, 733, 724, 566, 934],
  [0.79, 0.29, 102, 860, 932, 947, 765, 735, 640],
  [1.05, 0.26, 88, 390, 663, 559, 723, 612, 943],
  [1.14, 0.3, 102, 884, 777, 790, 898, 712, 940],
  // Books, page, hands and desk.
  [0.25, 0.23, 76, 15, 882, 159, 810, 286, 819],
  [0.51, 0.23, 66, 287, 886, 146, 896, 24, 966],
  [0.74, 0.28, 105, 47, 1035, 227, 1009, 432, 898],
  [0.05, 0.41, 70, 63, 1116, 383, 1159, 599, 1083],
  [0.63, 0.39, 136, 1225, 1029, 964, 1138, 682, 1112],
  [0.94, 0.32, 93, 382, 990, 506, 939, 688, 1037],
  [1.17, 0.27, 74, 967, 1068, 845, 942, 577, 979],
  // Short leaf dabs and pot.
  [0.08, 0.18, 58, 1046, 828, 1075, 727, 1124, 714],
  [0.31, 0.14, 54, 1173, 718, 1242, 723, 1292, 834],
  [0.62, 0.23, 88, 1076, 787, 1218, 779, 1244, 939],
  [0.91, 0.2, 82, 1125, 1038, 1194, 990, 1236, 883],
  // Iced Americano, from the rim down to the thick glass base.
  [0.58, 0.23, 58, 1080, 757, 1070, 838, 936, 825],
  [0.84, 0.35, 122, 970, 843, 1043, 922, 1010, 1052],
];

// Broad, wetter strokes close the gaps locally, with no screen-wide dissolve.
const washes = [
  [0.83, 0.47, 298, 229, 411, 416, 226, 622, 133],
  [1.11, 0.39, 315, 489, 184, 787, 28, 1050, 393],
  [1.34, 0.34, 264, 984, 402, 751, 249, 464, 394],
  [1.39, 0.42, 300, 341, 457, 559, 634, 930, 453],
  [1.56, 0.28, 255, 842, 607, 629, 688, 321, 570],
  [1.06, 0.41, 259, 183, 878, 364, 782, 454, 581],
  [1.39, 0.44, 295, 471, 665, 560, 773, 624, 1011],
  [1.58, 0.33, 284, 1090, 924, 866, 802, 753, 549],
  [1.79, 0.32, 236, 668, 972, 798, 804, 985, 697],
  [1.32, 0.29, 274, -82, 864, 135, 952, 385, 857],
  [1.71, 0.37, 311, 535, 983, 245, 1062, -105, 1033],
  [1.72, 0.45, 255, -115, 1180, 361, 1088, 818, 1141],
  [1.49, 0.36, 272, 1367, 806, 1161, 623, 1030, 929],
  [1.78, 0.32, 315, 928, 1041, 1212, 865, 1365, 947],
  [1.92, 0.4, 308, 1364, 1119, 907, 1111, 496, 993],
];

function surface(w, h) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  return canvas.getContext("2d");
}

// A loaded centre with sparse outer bristles. Sample once per brush so the
// same fibres leave continuous streaks instead of flickering between frames.
function tip(random, wet) {
  const brush = surface(96, 192);
  brush.fillStyle = "#fff";
  for (let i = 0; i < 192; i++) {
    const edge = Math.abs(i - 96) / 96;
    const load = 1 - edge ** (wet ? 8 : 2);
    const spread = Math.sqrt(load) * (19 + random() * 18);
    brush.globalAlpha = load * (wet ? 0.56 : 0.09 + random() * 0.23);
    if (wet || random() > 0.09)
      brush.fillRect(48 - spread, i, spread * 2 + random() * 10, 1);
  }
  return brush.canvas;
}

export function portraitPaint(w, h, random = Math.random) {
  return brushPaint(w, h, marks, washes, random);
}

export function brushPaint(w, h, marks, washes, random) {
  const mask = surface(w, h),
    colour = surface(w, h);
  const tips = [tip(random, false), tip(random, false), tip(random, true)];
  const passes = [...marks, ...washes].map(
    ([start, duration, width, x, y, cx, cy, endX, endY], i) => {
      const wet = i >= marks.length;
      const length =
        Math.hypot(cx - x, cy - y) + Math.hypot(endX - cx, endY - cy);
      const steps = Math.ceil(length / Math.min(width * 0.1, wet ? 10 : 5));
      const phase = random() * 6.28;
      const drift = wet ? 4 : Math.min(width * 0.28, 15);
      const points = [];
      for (let j = 0; j <= steps; j++) {
        const t = j / steps,
          u = 1 - t;
        const angle = Math.atan2(
          u * (cy - y) + t * (endY - cy),
          u * (cx - x) + t * (endX - cx),
        );
        const wobble =
          drift *
          (0.48 * Math.sin(10 * t + phase) +
            0.12 * Math.sin(31 * t + phase) +
            0.09 * (random() - 0.5));
        const pressure =
          (wet ? 1.14 : 0.41 + 0.68 * Math.sin(Math.PI * t) ** 0.55) *
          (1 + 0.11 * Math.sin(t * 12 + phase) + 0.035 * random());
        points.push({
          x:
            u * u * x +
            2 * t * u * cx +
            t * t * endX -
            Math.sin(angle) * wobble,
          y:
            u * u * y +
            2 * t * u * cy +
            t * t * endY +
            Math.cos(angle) * wobble,
          angle: angle + 0.22 * Math.sin(t * 5 + phase),
          size: width * pressure,
        });
      }
      return {
        start: start + random() * 0.035,
        duration: duration * (0.9 + 0.13 * random()),
        points,
        next: 0,
        tip: tips[wet ? 2 : i % 2],
      };
    },
  );
  let previous = 0;
  return (dest, image, time) => {
    if (time < previous) {
      mask.clearRect(0, 0, w, h);
      for (const pass of passes) pass.next = 0;
    }
    previous = time;
    if (time <= 0) return;
    // Deposit only new dabs. Slow frames catch up along the same path.
    for (const pass of passes) {
      if (time < pass.start) continue;
      const t = Math.min(1, (time - pass.start) / pass.duration);
      const distance = t * t * (2.6 - 1.6 * t);
      const last = Math.floor(distance * (pass.points.length - 1));
      while (pass.next <= last) {
        const { x, y, angle, size } = pass.points[pass.next++];
        const c = Math.cos(angle),
          s = Math.sin(angle);
        mask.setTransform(c, s, -s, c, x, y);
        mask.drawImage(pass.tip, -size * 0.22, -size * 0.5, size * 0.44, size);
      }
    }
    mask.resetTransform();
    colour.globalCompositeOperation = "copy";
    colour.drawImage(image, 0, 0);
    colour.globalCompositeOperation = "destination-in";
    colour.drawImage(mask.canvas, 0, 0);
    dest.drawImage(colour.canvas, 0, 0);
  };
}
