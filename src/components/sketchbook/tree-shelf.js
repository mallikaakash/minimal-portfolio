// Spine centre lines in the first photograph, before the sticker's 164px crop.
// The order follows sample-books. The same measurements drive ink and buttons.
export const width = 420,
  height = 1024;
const spines = [
  [307, 54, 423, 161, 16],
  [283, 87, 397, 193, 26],
  [216, 170, 329, 271, 22],
  [374, 352, 461, 258, 17],
  [387, 369, 481, 268, 22],
  [241, 326, 353, 429, 19],
  [226, 344, 339, 446, 22],
  [214, 360, 326, 461, 17],
  [376, 515, 477, 408, 24],
  [397, 532, 500, 422, 25],
  [403, 686, 521, 561, 30],
  [253, 660, 358, 741, 16],
  [230, 799, 348, 799, 15],
  [376, 787, 517, 780, 27],
  [421, 824, 529, 822, 41],
];
export const hits = spines.map(([x1, y1, x2, y2, h]) => ({
  x: (x1 + x2) / 2 - 164,
  y: (y1 + y2) / 2,
  w: Math.hypot(x2 - x1, y2 - y1),
  h,
  angle: Math.atan2(y2 - y1, x2 - x1),
}));
export const paths = hits.map(({ x, y, w, h, angle }) => {
  const dx = Math.cos(angle),
    dy = Math.sin(angle);
  return (
    [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]
      .map(
        ([a, b], i) =>
          (i ? "L" : "M") +
          (x + (a * w * dx - b * h * dy) / 2) +
          " " +
          (y + (a * w * dy + b * h * dx) / 2),
      )
      .join("") + "Z"
  );
});
