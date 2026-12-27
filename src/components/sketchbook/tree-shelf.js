import { books } from "@/content/sample-books";

// Use one set of measurements for the illustration, its ink paths and hit areas.
// The zigzag joints are in photo coordinates, with the room cropped away.
export const width = 420,
  height = 1010;
const left = 164,
  scale = 2;
const joints = [
  [396, 210],
  [310, 309],
  [396, 384],
  [318, 473],
  [413, 556],
  [346, 633],
  [427, 703],
  [350, 791],
  [420, 850],
];
const loads = [
  [
    [1, 161, 32],
    [null, 155, 15],
    [0, 154, 25],
  ],
  [
    [null, 150, 21],
    [2, 157, 30],
  ],
  [
    [4, 144, 26],
    [3, 140, 24],
  ],
  [
    [7, 149, 22],
    [6, 158, 28],
    [5, 153, 24],
  ],
  [
    [9, 154, 30],
    [8, 151, 29],
  ],
  [
    [null, 147, 19],
    [null, 145, 26],
    [null, 135, 19],
    [null, 138, 17],
  ],
  [
    [10, 162, 33],
    [null, 154, 22],
    [null, 155, 23],
  ],
  [
    [null, 132, 18],
    [11, 147, 23],
    [null, 144, 24],
    [null, 139, 17],
  ],
];

export function drawShelf(canvas) {
  canvas.width = width * scale;
  canvas.height = height * scale;
  const c = canvas.getContext("2d");
  c.scale(scale, scale);
  c.translate(-left, 0);
  c.lineCap = "round";
  c.lineJoin = "round";
  let seed = 73;
  const random = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const ink = "#332936",
    paths = [],
    hits = [];
  function stroke(d, col = ink, w = 1.35) {
    c.strokeStyle = col;
    c.lineWidth = w;
    c.stroke(new Path2D(d));
  }
  // Keep a world-space copy of the outlines for the pen animation.
  function outline(points, fill, closed = true) {
    const matrix = c.getTransform();
    let path = "",
      absolute = "";
    for (const [x, y] of points) {
      const p = matrix.transformPoint({ x, y });
      path += (path ? "L" : "M") + x + " " + y;
      absolute += (absolute ? "L" : "M") + p.x + " " + p.y;
    }
    if (closed) {
      path += "Z";
      absolute += "Z";
    }
    paths.push(absolute);
    if (fill) {
      c.fillStyle = fill;
      c.fill(new Path2D(path));
    }
    stroke(path);
    c.save();
    c.translate(0.6, -0.8);
    stroke(path, "#3c261d88", 0.65);
    c.restore();
  }
  function at(x, y, angle, paint) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    paint();
    c.restore();
  }
  function board(x, y, X, Y, h = 13) {
    const L = Math.hypot(X - x, Y - y);
    at(x, y, Math.atan2(Y - y, X - x), () => {
      outline(
        [
          [0, -h / 2],
          [L * 0.53, -h / 2 - 0.7],
          [L, -h / 2],
          [L + 1, h / 2],
          [2, h / 2],
        ],
        "#926144",
      );
      for (let j = 0; j < 12; j++) {
        const u = random() * L * 0.8,
          v = (random() - 0.5) * h;
        stroke(
          `M${u} ${v}q16 -1 ${random() * L * 0.2} .3`,
          j % 2 ? "#f8cb84aa" : "#39232385",
          0.8,
        );
      }
      stroke(`M2 ${-h / 2 + 2}l${L - 6} -.4`, "#efc592", 1.3);
    });
  }
  // Walnut post and recessed lower cabinet.
  outline(
    [
      [277, 97],
      [393, 102],
      [417, 844],
      [305, 846],
    ],
    "#684434",
  );
  for (let i = 0; i < 90; i++) {
    const y = 110 + random() * 670,
      x = 281 + random() * 102 + 0.034 * y;
    stroke(
      `M${x} ${y}q-1 18 2 ${10 + random() * 56}`,
      i % 2 ? "#efb77b4f" : "#281e2b77",
      1.2,
    );
  }
  outline(
    [
      [210, 852],
      [520, 844],
      [529, 977],
      [214, 986],
    ],
    "#443031",
  );
  outline(
    [
      [519, 848],
      [540, 823],
      [548, 951],
      [528, 979],
    ],
    "#674739",
  );
  board(208, 850, 530, 844, 17);
  board(212, 850, 219, 983);
  board(521, 846, 528, 973);
  board(212, 983, 532, 976, 15);
  board(368, 857, 370, 977, 9);
  // The coiled headphones and cable in the right cubby.
  stroke("M397 942C356 836 532 830 496 938", "#241f2a", 12);
  stroke("M393 921C378 853 485 839 498 905", "#93857d", 3);
  for (const x of [400, 482])
    at(x, 929, x === 400 ? -0.28 : 0.28, () => {
      outline(
        [
          [-16, -20],
          [-4, -26],
          [12, -20],
          [14, 21],
          [-4, 26],
          [-18, 19],
        ],
        "#292637",
      );
      stroke("M-8 -19Q-12 2 -7 16", "#a39883", 2);
    });
  stroke(
    "M403 951C429 960 483 923 474 966C465 1000 551 1017 557 968",
    "#271e2a",
    4,
  );
  stroke("M556 967l2 -13", ink, 7);
  // Volumes whose titles are obscured retain their spine colours and tooling.
  const extras = [
    "#a39789",
    "#496076",
    "#e9c945",
    "#80415e",
    "#ebd8a4",
    "#473b31",
    "#fff0cd",
    "#f6dfb8",
    "#a4c6cc",
    "#42343a",
    "#c4ad89",
    "#393440",
  ];
  let extra = 0;
  function spine(i, w, h, shade) {
    const color =
      i === null ? shade || extras[extra++ % extras.length] : books[i][4];
    const dark = parseInt(color.slice(1, 3), 16) < 180;
    const lettering = dark ? "#fff2ce" : "#3a2831";
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#21162566");
    g.addColorStop(0.22, "#fff5dc22");
    g.addColorStop(0.76, "#fff5dc00");
    g.addColorStop(1, "#19162856");
    outline(
      [
        [1, 2],
        [w * 0.42, 0.25],
        [w - 1, 1],
        [w, h - 2],
        [w - 3, h],
        [2, h - 1],
        [0, h - 4],
      ],
      color,
    );
    c.fillStyle = g;
    c.fillRect(1, 1, w - 2, h - 2);
    for (let j = 0; j < 22; j++) {
      const x = 3 + random() * (w - 12);
      stroke(
        `M${x} ${2 + random() * (h - 5)}l${3 + random() * 6} -1`,
        "#fbdec941",
        0.75,
      );
    }
    for (const x of [5, 8, w - 10])
      stroke(`M${x} 2l.5 ${h - 4}`, "#e6bc78bb", 0.95);
    c.fillStyle = lettering;
    if (i === null) {
      const mid = h / 2;
      for (const x of [16, w - 54]) {
        stroke(`M${x} ${mid}q7 -4 11 0t10 0`, lettering, 0.9);
      }
      stroke(`M41 ${mid}l8 -1 4 -3 4 3 8 1 -8 1 -4 3 -4 -3Z`, lettering, 1);
      stroke(`M35 ${mid + 5}h37M35 ${mid - 5}h37`, "#edc38d99", 0.9);
      stroke(`M${w - 29} ${h / 2}l6 -4 6 4 -6 4Z`, lettering, 0.85);
      return;
    }
    const { x, y } = c.getTransform().transformPoint({ x: w / 2, y: h / 2 });
    hits[i] = {
      x: x / scale,
      y: y / scale,
      w,
      h,
      angle: Math.atan2(c.getTransform().b, c.getTransform().a),
    };
    c.font = h * 0.73 + "px Hand";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(books[i][0].toUpperCase(), w / 2, h * 0.5, w - 29);
    c.beginPath();
    c.arc(w - 5, h / 2, 2, 0, Math.PI * 2);
    c.fill();
  }
  for (let j = 0; j < 6; j++)
    at(228, 864 + j * 18, -0.022, () =>
      spine(null, 131, 18, j % 2 ? "#392e39" : "#4a4054"),
    );
  at(230, 816, -0.026, () => spine(null, 127, 26, "#302b34"));
  at(226, 789, -0.022, () => spine(12, 124, 26));
  at(421, 802, -0.02, () => spine(14, 135, 40));
  at(379, 769, -0.023, () => spine(13, 137, 34));
  for (let j = 0; j < joints.length; j++) {
    const [x, y] = joints[j];
    const extension = j === 0 ? 270 : j === 1 ? 142 : 123;
    const u = joints[j - 1] || [185, 28];
    const before = Math.atan2(y - u[1], x - u[0]);
    const dx = Math.cos(before),
      dy = Math.sin(before);
    const startX =
      x -
      dx * (j === 0 ? extension : Math.hypot(x - u[0], y - u[1]) + extension);
    const startY =
      y -
      dy * (j === 0 ? extension : Math.hypot(x - u[0], y - u[1]) + extension);
    board(startX, startY, x + dx * 4, y + dy * 4, 12);
    if (!loads[j]) continue;
    const right = j > 0 && j % 2 === 0;
    const [nx, ny] = joints[j + 1];
    const axis =
      j === 0 ? before : Math.atan2(ny - y, nx - x) - (right ? Math.PI : 0);
    at(x, y, axis, () => {
      let bottom = -7;
      for (const [i, w, h] of loads[j]) {
        bottom -= h;
        at(right ? 7 : -7 - w, bottom, 0, () => spine(i, w, h));
      }
    });
  }
  // Scattered pencil grain across the paint, never on the surrounding page.
  const pixels = c.getImageData(0, 0, canvas.width, canvas.height);
  const data = pixels.data;
  for (let i = 0; i < data.length; i += 4) {
    if (!data[i + 3]) continue;
    const v = (random() - 0.43) * 46;
    for (let k = 0; k < 3; k++) data[i + k] += v;
  }
  c.putImageData(pixels, 0, 0);
  return { paths, hits };
}
