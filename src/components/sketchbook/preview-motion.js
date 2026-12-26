// Previews live outside the normal flow. Never move a title or its measured ink.
export function previews(root, signal) {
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
    current.parentElement.classList.remove("previewing");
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
    const below = box.bottom + 10,
      above = box.top - h - 10;
    let x = box.left + (box.width - w) / 2,
      y = below;
    if (row.matches(".job") && innerWidth > 900) {
      x = box.left;
      y = title.bottom + 65;
    } else if (below + h > innerHeight - 10) y = above;
    if (y < top || y + h > innerHeight - 10) {
      y = title.top > innerHeight * 0.55 ? top : innerHeight - h - 12;
    }
    preview.style.left = Math.max(12, Math.min(x, innerWidth - w - 12)) + "px";
    preview.style.top = Math.max(top, y) + "px";
    row.classList.add("spotlight");
    row.parentElement.classList.add("previewing");
  }
  for (const row of root.querySelectorAll(".job,.projectSheet")) {
    const button = row.querySelector(".previewTrigger");
    // Scrolling can put a card under a stationary mouse. Only an actual
    // pointer movement starts a hover, including one inside that same card.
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
