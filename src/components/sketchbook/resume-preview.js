export function resumePreview(root, signal) {
  const link = root.querySelector(".resume");
  const peek = root.querySelector(".resumePeek");
  const reader = root.querySelector("#resumeReader");
  const page = reader.querySelector(".resumeSheet");
  const zoom = reader.querySelector("[aria-pressed]");
  const on = (node, type, fn) => node.addEventListener(type, fn, { signal });
  const profile = root.querySelector(".profilePeek");
  const strip = root.querySelector(".links");
  let active;
  const hide = () => {
    active = null;
    peek.hidden = true;
    profile.hidden = true;
  };
  function show(trigger) {
    if (reader.open) return;
    if (active !== trigger) {
      hide();
      active = trigger;
    }
    const card = trigger === link ? peek : profile;
    if (card === profile) {
      const name = trigger.getAttribute("aria-label");
      profile.dataset.network = name;
      profile.querySelector("strong").textContent = name;
    }
    const box = trigger.getBoundingClientRect();
    const row = strip.getBoundingClientRect();
    card.hidden = false;
    const w = card.offsetWidth,
      h = card.offsetHeight;
    const gap = 14;
    const x = Math.max(
      gap,
      Math.min(innerWidth - w - gap, box.left + (box.width - w) / 2),
    );
    const topLimit =
      Math.max(0, root.querySelector("header").getBoundingClientRect().bottom) +
      gap;
    const above = row.top - topLimit;
    const below = innerHeight - gap - row.bottom;
    const y =
      above >= h + gap || above > below ? row.top - h - gap : row.bottom + gap;
    card.style.left = x + "px";
    card.style.top =
      Math.max(topLimit, Math.min(innerHeight - h - gap, y)) + "px";
  }
  for (const trigger of strip.querySelectorAll("a")) {
    on(trigger, "pointerenter", (e) => {
      if (e.pointerType === "mouse") show(trigger);
    });
    on(trigger, "focus", () => {
      if (trigger.matches(":focus-visible")) show(trigger);
    });
    on(trigger, "blur", () => {
      if (active === trigger && !trigger.matches(":hover")) hide();
    });
    on(trigger, "pointerleave", () => {
      if (active === trigger) hide();
    });
  }
  function reposition() {
    if (!active) return;
    const rect = active.getBoundingClientRect();
    if (rect.bottom < 76 || rect.top > innerHeight) hide();
    else show(active);
  }
  on(window, "scroll", reposition);
  on(window, "resize", reposition);
  on(window, "keydown", (e) => {
    if (e.key === "Escape") hide();
  });
  on(link, "click", (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || !reader.showModal)
      return;
    e.preventDefault();
    hide();
    reader.showModal();
    page.scrollTo(0, 0);
  });
  function setZoom(active) {
    zoom.setAttribute("aria-pressed", String(active));
    zoom.textContent = active ? "Fit page" : "Zoom in";
    page.classList.toggle("enlarged", active);
  }
  on(zoom, "click", () => setZoom(!page.classList.contains("enlarged")));
  on(reader.querySelector("[aria-label='Close résumé']"), "click", () =>
    reader.close(),
  );
  on(reader, "click", (e) => {
    if (e.target === reader) reader.close();
  });
  on(reader, "close", () => {
    hide();
    setZoom(false);
  });
}
