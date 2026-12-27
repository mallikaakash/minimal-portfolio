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
    // Prefer the outer margin, keeping all four links available while browsing.
    const edge = root.querySelector("main").getBoundingClientRect().right;
    let x = Math.min(edge + 14, innerWidth - w - 14);
    let y = row.top + (row.height - h) / 2;
    if (x < link.getBoundingClientRect().right + 16) {
      x = Math.max(
        14,
        Math.min(innerWidth - w - 14, box.left + (box.width - w) / 2),
      );
      y = row.top - h - 14;
      if (y < 94) y = row.bottom + 20;
    }
    card.style.left = x + "px";
    card.style.top = Math.max(94, Math.min(innerHeight - h - 14, y)) + "px";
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
