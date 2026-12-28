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
  [298, 68, 411, 174, 16],
  [257, 514, 351, 593, 23],
  [228, 522, 339, 618, 14],
  [386, 659, 480, 555, 23],
  [277, 631, 384, 718, 15],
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

// Unrotate each photographed spine once. The button stays still as the crop lifts.
function cropSpine(photo, { x, y, w, h, angle }) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(w * 2);
  canvas.height = h * 2;
  const ctx = canvas.getContext("2d");
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.scale(2, 2);
  ctx.rotate(-angle);
  ctx.drawImage(photo, -x, -y);
  return canvas;
}

export function mountSticker(shelf, photo, books, read, signal) {
  const board = shelf.parentElement;
  const guide = shelf.querySelector(".shelfGuide");
  const label = board.querySelector(".spineLabel");
  let dx = 0,
    dy = 0,
    drag,
    moved = false,
    touched,
    active;
  function clear() {
    active?.classList.remove("raised");
    active = null;
    label.hidden = true;
  }
  function move(x, y) {
    clear();
    // Keep the guide inside the board too, including beside the shelf in landscape.
    const left = shelf.offsetLeft + Math.min(0, guide.offsetLeft);
    const right = shelf.offsetLeft + Math.max(shelf.offsetWidth, guide.offsetLeft + guide.offsetWidth);
    const top = shelf.offsetTop + Math.min(0, guide.offsetTop);
    const bottom = shelf.offsetTop + Math.max(shelf.offsetHeight, guide.offsetTop + guide.offsetHeight);
    dx = Math.max(-left, Math.min(x, board.clientWidth - right));
    dy = Math.max(-top, Math.min(y, board.clientHeight - bottom));
    shelf.style.translate = dx + "px " + dy + "px";
  }
  window.addEventListener("resize", () => move(dx, dy), { signal });
  shelf.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Escape") clear();
      if (e.target !== shelf) return;
      const step = {
        ArrowRight: [16, 0],
        ArrowLeft: [-16, 0],
        ArrowDown: [0, 16],
        ArrowUp: [0, -16],
        Home: [-dx, -dy],
      }[e.key];
      if (step) {
        e.preventDefault();
        move(dx + step[0], dy + step[1]);
      }
    },
    { signal },
  );
  shelf.addEventListener(
    "pointerdown",
    (e) => {
      if (!e.isPrimary || e.button !== 0) return;
      touched =
        e.pointerType === "touch"
          ? document.elementFromPoint(e.clientX, e.clientY)?.closest(".book")
          : null;
      moved = false;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, dx, dy };
    },
    { signal },
  );
  window.addEventListener(
    "pointermove",
    (e) => {
      if (drag?.id !== e.pointerId) return;
      const x = e.clientX - drag.x,
        y = e.clientY - drag.y;
      if (!moved && Math.hypot(x, y) < 6) return;
      if (!moved) {
        moved = true;
        shelf.setPointerCapture(e.pointerId);
        shelf.classList.add("moving");
      }
      move(drag.dx + x, drag.dy + y);
    },
    { signal },
  );
  function stop(e) {
    if (e.pointerId !== drag?.id) return;
    drag = null;
    shelf.classList.remove("moving");
  }
  for (const name of ["pointerup", "pointercancel"])
    window.addEventListener(name, stop, { signal });
  books.forEach(([title], i) => {
    const { x, y, w, h, angle } = hits[i];
    const button = document.createElement("button");
    button.className = "book";
    button.dataset.index = String(i);
    button.setAttribute("aria-label", title);
    button.setAttribute("aria-haspopup", "dialog");
    Object.assign(button.style, {
      left: (100 * (x - w / 2)) / width + "%",
      top: (100 * (y - h / 2)) / height + "%",
      width: (100 * w) / width + "%",
      height: (100 * h) / height + "%",
      transform: "rotate(" + angle + "rad)",
    });
    button.style.setProperty("--pull", x < 200 ? "-10%" : "10%");
    button.append(cropSpine(photo, hits[i]));
    function show() {
      if (drag || shelf.classList.contains("moving")) return;
      clear();
      active = button;
      button.classList.add("raised");
      label.textContent = title;
      label.hidden = false;
      const base = board.getBoundingClientRect();
      const box = button.getBoundingClientRect();
      const margin = label.offsetWidth / 2 + 6;
      const left = box.left - base.left - margin - 28;
      const right = box.right - base.left + margin + 28;
      const beside = x < 200 ? left : right;
      if (beside >= margin && beside <= base.width - margin) {
        label.style.left = beside + "px";
        label.style.top =
          box.top - base.top + (box.height + label.offsetHeight) / 2 + "px";
      } else {
        label.style.left =
          Math.max(
            margin,
            Math.min(base.width - margin, box.left + box.width / 2 - base.left),
          ) + "px";
        const above = box.top - 20;
        const top =
          above - label.offsetHeight < 82
            ? box.bottom + 20 + label.offsetHeight
            : above;
        label.style.top = top - base.top + "px";
      }
    }
    button.onpointerenter = (e) => {
      if (e.pointerType !== "touch") show();
    };
    button.onpointerleave = button.onblur = () => {
      if (active === button) clear();
    };
    button.onfocus = () => {
      if (button.matches(":focus-visible")) show();
    };
    button.onclick = (e) => {
      if (e.detail && moved) return;
      clear();
      read(e.detail && touched ? Number(touched.dataset.index) : i);
    };
    shelf.append(button);
    signal.addEventListener("abort", () => button.remove(), { once: true });
  });
  return clear;
}
