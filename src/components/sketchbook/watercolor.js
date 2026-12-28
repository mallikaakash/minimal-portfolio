import { clamp, ease } from "./lettering";

const random = (a, b) => a + Math.random() * (b - a);
const ramp = (t) => ease(clamp(t));

// Measure text nodes separately so inline highlights don't duplicate lines.
function linesOf(el, origin) {
  const lines = [];
  const range = document.createRange();
  const nodes = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  while (nodes.nextNode()) {
    range.selectNodeContents(nodes.currentNode);
    for (const rect of range.getClientRects()) {
      if (!rect.width) continue;
      const y = rect.top - origin.top + rect.height / 2;
      const last = lines.at(-1);
      if (last && Math.abs(last.y - y) < 5) {
        last.right = rect.right - origin.left;
      } else {
        lines.push({ x: rect.left - origin.left, right: rect.right - origin.left, y });
      }
    }
  }
  return lines;
}

// Sample the bristles once, including dry gaps and split tips. Each pass
// has its own pressure curve and direction, even on the return stroke.
function pass(x, end, y, depth, colour, start, duration) {
  const tilt = random(-3, 3);
  const curl = random(-3, 3);
  const hairs = Array.from({ length: Math.ceil(depth * 2.4) }, () => {
    const offset = random(-1, 1);
    const dry = Math.random() < 0.33;
    return {
      offset: offset * depth / 2,
      from: dry ? random(0.1, 0.6) : random(-0.03, 0.05),
      to: dry ? random(0.64, 1) : random(0.89, 1.03),
      lag: random(-0.09, 0.05) - 0.07 * offset * offset,
      width: random(0.45, 1.65),
      alpha: random(0.065, 0.21),
      drift: random(-1.5, 1.5),
    };
  });
  return (ctx, t) => {
    const q = (t - start) / duration;
    if (q <= 0 || q >= 2.25) return;
    const fade = ramp((2.25 - q) / 1.34);
    ctx.strokeStyle = colour;
    for (const hair of hairs) {
      const stop = Math.min(hair.to, ramp(q + hair.lag) * 1.05);
      if (stop <= hair.from) continue;
      ctx.globalAlpha = fade * hair.alpha;
      ctx.lineWidth = hair.width;
      ctx.beginPath();
      for (let i = 0; i <= 10; i++) {
        const u = hair.from + (stop - hair.from) * i / 10;
        const pressure = 0.6 + 0.46 * Math.sin(u * 3.6);
        ctx.lineTo(
          x + (end - x) * u,
          y + hair.offset * pressure + (tilt + hair.drift) * u +
            curl * Math.sin(u * 5) + 0.4 * Math.sin(u * 17),
        );
      }
      ctx.stroke();
    }
  };
}

function lineStrokes({ x, right, y }, start, accent) {
  const length = right - x;
  const span = random(0.16, 0.235);
  const reverse = Math.random() < 0.29;
  const a = x - 7, b = right + 7;
  const colour = accent ? "#eba125" : "#418bd8";
  const across = pass(reverse ? b : a, reverse ? a : b, y, 19, colour, start, span);
  const back = pass(reverse ? a : b, x + length * random(0.23, 0.72),
    y + 5, 10, accent ? "#f7c451" : "#37aaa9", start + span * 0.68, 0.12);
  const graphite = Array.from({ length: Math.min(32, length / 6) }, () =>
    [random(0, 1), random(4, 13), random(-5, 4)]);
  return (ctx, t) => {
    const age = t - start;
    if (age < 0 || age > 0.54) return;
    across(ctx, t);
    back(ctx, t);
    ctx.strokeStyle = "#394660";
    ctx.globalAlpha = 0.36 * ramp((0.29 - age) * 6);
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    for (const [u, h, dy] of graphite) {
      if (u > age * 7) continue;
      const px = x + length * u;
      ctx.moveTo(px, y + dy + 6);
      ctx.lineTo(px + 8, y + dy + 6 - h);
    }
    ctx.stroke();
    ctx.globalAlpha = 0.52 * ramp((0.5 - age) * 4);
    ctx.strokeStyle = accent ? "#c97620" : "#215baa";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(a, y + 9);
    ctx.quadraticCurveTo(x + length * 0.34 * ramp(age / span), y + 11,
      a + (b - a) * ramp(age / span), y + 8);
    ctx.stroke();
  };
}

// Only keep a backing store while the strokes are visible. Long lists can
// contain dozens of rows, each with a device-resolution canvas.
export function watercolor(host, selector) {
  const intro = host.matches("article");
  let canvas, ctx, width, height, marks;
  function measure() {
    const origin = canvas.getBoundingClientRect();
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const scale = Math.min(devicePixelRatio, 2);
    canvas.width = width * scale;
    canvas.height = height * scale;
    ctx.scale(scale, scale);
    marks = [];
    host.querySelectorAll(selector).forEach((el, i) => {
      const lines = linesOf(el, origin);
      lines.forEach((line, j) => {
        const delay = intro ? random(0, 0.09) : i * 0.095;
        const start = delay + (j / lines.length) * (intro ? 0.49 : 0.32);
        marks.push(lineStrokes(line, start, i === 0 || (i + j) % 4 === 0));
      });
    });
    const highlights = host.querySelectorAll("mark, article em");
    // A phrase can wrap across two lines on phones.
    for (const box of Array.from(highlights).flatMap((el) => [...el.getClientRects()])) {
      const x = box.left - origin.left + box.width / 2;
      const y = box.top - origin.top + box.height / 2;
      marks.push((pen, t) => {
        const q = ramp((t - 0.48) / 0.23);
        if (!q) return;
        pen.globalAlpha = 0.75 * ramp((1 - t) / 0.21);
        pen.lineWidth = 1.25;
        pen.strokeStyle = "#255ca3";
        pen.beginPath();
        for (let i = 0; i <= 80 * q; i++) {
          const angle = i * 0.094 - 1.8;
          pen.lineTo(x + (box.width / 2 + 6) * Math.cos(angle),
            y + (box.height / 2 + 2) * Math.sin(angle) - 2 * Math.cos(angle) + i / 45);
        }
        pen.stroke();
      });
    }
  }
  return (time) => {
    if (time <= 0 || time >= 1) {
      if (canvas) {
        canvas.remove();
        canvas = ctx = marks = null;
      }
      return;
    }
    if (!canvas) {
      canvas = document.createElement("canvas");
      canvas.className = "watercolor";
      canvas.setAttribute("aria-hidden", "true");
      host.append(canvas);
      ctx = canvas.getContext("2d");
    }
    if (!marks || width !== canvas.clientWidth || height !== canvas.clientHeight) measure();
    ctx.clearRect(0, 0, width, height);
    for (const draw of marks) draw(ctx, time);
  };
}
