// Previews live outside the normal flow. Never move a title or its measured ink.
export function previews(root, signal) {
  const list = root.querySelector(".projectList");
  const gutters = new ResizeObserver(() => {
    list.style.setProperty("--project-gutter", list.getBoundingClientRect().left + "px");
  });
  gutters.observe(root);
  gutters.observe(list);
  signal.addEventListener("abort", () => gutters.disconnect(), { once: true });

  let current,
    pinned = false,
    timer,
    dismissed;
  const close = () => {
    clearTimeout(timer);
    timer = undefined;
    if (!current) return;
    current.querySelector(".workPreview").hidden = true;
    current
      .querySelector(".previewTrigger")
      .setAttribute("aria-expanded", "false");
    current.classList.remove("spotlight");
    current = null;
    pinned = false;
  };
  function show(row, lock = false) {
    clearTimeout(timer);
    timer = undefined;
    if (row === current) {
      pinned = lock;
      return;
    }
    close();
    current = row;
    pinned = lock;
    const preview = row.querySelector(".workPreview");
    preview.hidden = false;
    row.querySelector(".previewTrigger").setAttribute("aria-expanded", "true");
    const box = row.getBoundingClientRect(),
      title = row.querySelector("h3").getBoundingClientRect();
    const top =
      root.querySelector("header").getBoundingClientRect().bottom + 10;
    const h = preview.offsetHeight,
      w = preview.offsetWidth;
    // Place the print beside the active row when there is enough room.
    // Otherwise use the larger gap above or below it.
    const gap = 18;
    const bottom = innerHeight - 12;
    let x = innerWidth > 720 ? box.left : box.left + (box.width - w) / 2;
    let y = box.top + (box.height - h) / 2;
    if (box.right + gap + w <= innerWidth - 12) {
      x = box.right + gap;
    } else if (box.left - gap - w >= 12) {
      x = box.left - gap - w;
    } else if (box.bottom + gap + h <= bottom) {
      y = box.bottom + gap;
    } else if (box.top - gap - h >= top) {
      y = box.top - gap - h;
    } else {
      y = title.top - top > bottom - title.bottom ? top : bottom - h;
    }
    preview.classList.toggle("beside", x >= box.right || x + w <= box.left);
    preview.style.left = Math.max(12, Math.min(x, innerWidth - w - 12)) + "px";
    preview.style.top = Math.max(top, Math.min(y, bottom - h)) + "px";
    row.classList.add("spotlight");
  }
  for (const row of root.querySelectorAll(".projectRow")) {
    const button = row.querySelector(".previewTrigger");
    // Scrolling can put a row under a stationary mouse. Only an actual
    // pointer movement starts a hover, including one inside that same row.
    row.addEventListener(
      "pointermove",
      (e) => {
        if (
          e.pointerType !== "mouse" ||
          pinned ||
          current === row ||
          dismissed === row ||
          timer !== undefined
        )
          return;
        timer = setTimeout(() => {
          timer = undefined;
          if (row.matches(":hover")) show(row);
        }, 145);
      },
      { signal },
    );
    row.addEventListener(
      "pointerleave",
      (e) => {
        if (dismissed === row) dismissed = null;
        if (e.pointerType === "mouse" && !pinned) close();
      },
      { signal },
    );
    button.addEventListener(
      "focus",
      () => {
        if (button.matches(":focus-visible")) show(row);
      },
      { signal },
    );
    button.addEventListener(
      "blur",
      () => {
        if (current === row) close();
      },
      { signal },
    );
    row.addEventListener(
      "click",
      (e) => {
        if (e.target === row && (e.clientX < row.getBoundingClientRect().left || e.clientX > row.getBoundingClientRect().right)) return;
        if (e.target.closest("a") || window.getSelection()?.toString()) return;
        if (row === current && pinned) close();
        else show(row, true);
      },
      { signal },
    );
  }
  document.addEventListener(
    "pointerdown",
    (e) => {
      if (current && !current.contains(e.target)) close();
    },
    { signal },
  );
  document.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Escape") {
        dismissed = current;
        close();
      }
    },
    { signal },
  );
  window.addEventListener("scroll", close, { signal, passive: true });
  window.addEventListener("resize", close, { signal });
  signal.addEventListener("abort", close, { once: true });
}
