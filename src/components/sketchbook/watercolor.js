import { clamp, ease } from "./lettering";

const smooth = (x) => ease(clamp(x));

// A closed, uneven wet edge. Subdivide the same contour at progressively
// finer scales so the paper texture stays still as pigment diffuses.
function edge() {
  let rim = Array.from({ length: 9 }, () => 0.8 + Math.random() * 0.34);
  for (let amplitude = 0.22; rim.length < 256; amplitude *= 0.67) {
    rim = rim.flatMap((r, i) => [
      r,
      (r + rim[(i + 1) % rim.length]) / 2 + (Math.random() - 0.5) * amplitude,
    ]);
  }
  return rim.map((r, i) => {
    const angle = (2 * Math.PI * i) / rim.length;
    return [Math.cos(angle), Math.sin(angle), r];
  });
}

function bloom(x, y, rx, ry, color, delay) {
  const contours = Array.from({ length: 5 }, edge);
  const speed = 0.9 + Math.random() * 0.25;
  return (ctx, time) => {
    const age = (time - delay) * speed;
    if (age <= 0) return;
    const wet = smooth(age * 5) * smooth((1 - time) * 2.35);
    ctx.fillStyle = ctx.strokeStyle = color;
    contours.forEach((points, i) => {
      const flow = 1 - Math.exp(-age * (6 + i));
      ctx.beginPath();
      for (const [u, v, r] of points) {
        const radius = flow * (r + (1 - flow) * (r - 1));
        ctx.lineTo(x + u * rx * radius, y + v * ry * radius);
      }
      ctx.closePath();
      ctx.globalAlpha = 0.023 * wet;
      ctx.fill();
      // A little extra pigment collects at the drying perimeter.
      ctx.globalAlpha = 0.032 * wet;
      ctx.lineWidth = 0.85;
      ctx.stroke();
    });
  };
}

export function watercolor(host, intro = false) {
  const canvas = host.querySelector(".watercolor");
  const ctx = canvas.getContext("2d");
  let width, height, pools, guides;
  function measure() {
    width = canvas.width = canvas.clientWidth;
    height = canvas.height = canvas.clientHeight;
    const texts = host.querySelectorAll(intro ? "p" : ".jobTitle, .workCopy");
    guides = Array.from(texts, (el) => {
      const line = parseFloat(getComputedStyle(el).lineHeight);
      return [
        el.offsetLeft - canvas.offsetLeft,
        el.offsetTop - canvas.offsetTop + (line || 28) * 0.86,
        el.offsetWidth,
      ];
    });
    const [x, y, w] = guides[0];
    const spread = Math.min(w * 0.37, 146);
    pools = intro
      ? [
          bloom(x + w * 0.32, y, spread, 54, "#268cd3", 0.035),
          bloom(x + w * 0.56, y + 22, spread, 42, "#19a3bb", 0.14),
          bloom(x + w * 0.64, guides[1][1] + 20, spread, 68, "#5276d5", 0.22),
          bloom(x + w * 0.31, guides[2][1], spread, 39, "#449dd9", 0.34),
        ]
      : [
          bloom(43, y - 3, 43, 35, "#364db9", 0),
          bloom(x + 73, y - 6, 87, 30, "#4963bf", 0.08),
          bloom(x + spread, guides[1][1] + 4, spread, 36, "#558ed7", 0.2),
        ];
  }
  return (time) => {
    if (time <= 0 || time >= 1) {
      canvas.hidden = true;
      return;
    }
    canvas.hidden = false;
    if (width !== canvas.clientWidth || height !== canvas.clientHeight) measure();
    ctx.clearRect(0, 0, width, height);
    for (const paint of pools) paint(ctx, time);
    ctx.strokeStyle = "#344964";
    ctx.lineWidth = 0.8;
    guides.forEach(([x, y, w], i) => {
      const t = time - i * 0.035;
      const length = w * smooth(t * 5.6);
      ctx.globalAlpha = 0.26 * smooth(t * 10) * smooth((0.55 - t) * 3);
      ctx.beginPath();
      ctx.moveTo(x - 8, y);
      ctx.quadraticCurveTo(x + length * 0.6, y - 1.6, x + length, y + 0.5);
      ctx.moveTo(x - 3, y - 13);
      ctx.lineTo(x - 4, y + 5);
      ctx.stroke();
    });
  };
}
