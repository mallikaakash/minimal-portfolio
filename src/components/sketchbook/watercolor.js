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
function pass(x, end, y, depth, colour, start, duration, tilt = random(-3, 3)) {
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

// Deal each gesture once before repeating it. Titles and body lines draw
// from separate sets so neighbouring rows have distinct silhouettes.
function sequence(styles) {
  let bag = [], last;
  return () => {
    if (!bag.length) bag = [...styles];
    const options = bag.filter((style) => style !== last);
    last = options[Math.floor(random(0, options.length))];
    bag.splice(bag.indexOf(last), 1);
    return last;
  };
}

const nextTitle = sequence(["swing", "hatch", "loop", "cross", "flick"]);
const nextLine = sequence(["swing", "rest", "hatch", "flick", "broken", "cross"]);
const inks = ["#367fc8", "#239e9b", "#e3961c", "#d96946", "#6969ba"];

// A continuous pencil line with a quicker lift at the end.
function pencil(point, colour, start, duration, weight = 1.4) {
  const steps = duration < 0.05 ? 4 : 80;
  const points = Array.from({ length: steps + 1 }, (_, i) => point(i / steps));
  return (ctx, time) => {
    const age = time - start;
    if (age <= 0 || age >= duration + 0.26) return;
    const stop = steps * ramp(age / duration);
    ctx.strokeStyle = colour;
    ctx.lineCap = "round";
    ctx.globalAlpha = 0.78 * ramp((duration + 0.26 - age) / 0.2);
    ctx.lineWidth = weight;
    ctx.beginPath();
    for (let i = 0; i <= stop; i++) ctx.lineTo(...points[i]);
    ctx.stroke();
  };
}

function gesture(marks, { x, right, y }, start, style, colour) {
  const span = random(0.12, 0.24);
  const width = right - x;
  const a = x - 5, b = right + 5;
  const reverse = Math.random() < 0.34;
  const from = reverse ? b : a, to = reverse ? a : b;
  const ink = colour === "#e3961c" ? "#b36519" : "#27548c";

  switch (style) {
    case "rest":
      return;
    case "swing":
      marks.push(pass(from, to, y + 1, random(19, 28), colour, start, span));
      marks.push(pass(to, from + (to - from) * random(0.25, 0.7),
        y + 6, 9, colour, start + span * 0.83, 0.12));
      break;
    case "cross": {
      const mid = x + width * random(0.36, 0.65);
      marks.push(pass(a, mid + 14, y + 4, 17, colour, start, span, -10));
      marks.push(pass(b, mid - 18, y + 4, 14, "#4197bf", start + 0.06, span, -9));
      break;
    }
    case "broken": {
      const step = width / 3;
      for (let i = 0; i < 3; i++) {
        const left = x + step * i;
        marks.push(pass(left - 6, left + step + 4, y + random(-4, 5),
          random(10, 22), colour, start + i * 0.06, 0.115));
      }
      break;
    }
    case "hatch": {
      // Short slanted strokes, concentrated on just part of the line.
      const size = Math.min(width * 0.78, 164);
      const left = x + random(0, width - size);
      const slope = random(6, 13) * (reverse ? -1 : 1);
      marks.push(pass(left, left + size, y + 2, 12, colour, start, span));
      for (let i = 0; i < size; i += random(3, 6)) {
        const px = left + i;
        const h = random(8, 19) * Math.sin(Math.PI * i / size);
        marks.push(pencil((u) => [px + slope * u, y + 6 - h * u],
          ink, start + (i / size) * span, 0.04, random(0.5, 1.1)));
      }
      break;
    }
    case "loop":
      marks.push(pencil((u) => {
        const angle = -1.3 + 7.15 * u;
        return [x + width / 2 + (width / 2 + 6) * Math.cos(angle),
          y + 13 * Math.sin(angle) - 3 * Math.cos(angle) + 3 * u];
      }, ink, start, span + 0.06));
      break;
    case "flick": {
      const bow = random(-5, 4);
      marks.push(pencil((u) => [a + (b - a) * u,
        y + 10 + bow * Math.sin(Math.PI * u) - 2 * u], ink, start, span));
      marks.push(pass(b, x + width * 0.4, y + 10, 7, colour, start + span, 0.11));
      // Three quick pressure marks at the lift of the pen.
      for (let i = 0; i < 3; i++) {
        const angle = -1.24 + i * 0.58;
        marks.push(pencil((u) => [b + (2 + 7 * u) * Math.cos(angle),
          y - 3 + (2 + 7 * u) * Math.sin(angle)], ink, start + span + i * 0.032, 0.045));
      }
      break;
    }
  }
}

// Only keep a backing store while the strokes are visible. Long lists can
// contain dozens of rows, each with a device-resolution canvas.
export function watercolor(host, selector) {
  const intro = host.matches("article");
  // Preserve the same gestures across a resize.
  const choices = {};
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
        const key = i + "/" + j;
        const title = i === 0 && j === 0;
        const choice = choices[key] ??= {
          style: title ? nextTitle() : nextLine(),
          colour: inks[Math.floor(random(0, inks.length))],
          delay: random(0, title ? 0.055 : 0.09),
        };
        const delay = intro ? 0 : i * 0.083;
        const start = delay + choice.delay + (j / lines.length) * (intro ? 0.43 : 0.28);
        gesture(marks, line, start, choice.style, choice.colour);
      });
    });
    const highlights = host.querySelectorAll("mark, article em");
    // A phrase can wrap across two lines on phones.
    for (const box of Array.from(highlights).flatMap((el) => [...el.getClientRects()])) {
      const line = {
        x: box.left - origin.left,
        right: box.right - origin.left,
        y: box.top - origin.top + box.height / 2,
      };
      const style = box.width > 135 ? "flick" : "loop";
      gesture(marks, line, random(0.42, 0.49), style, "#e3961c");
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
    canvas.style.opacity = String(ramp((1 - time) / 0.08));
    for (const draw of marks) draw(ctx, time);
  };
}
