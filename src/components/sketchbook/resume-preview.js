export function resumePreview(root, signal) {
  const link = root.querySelector(".resume");
  const peek = root.querySelector(".resumePeek");
  const reader = root.querySelector("#resumeReader");
  const page = reader.querySelector(".resumeSheet");
  const zoom = reader.querySelector("[aria-pressed]");
  const on = (node, type, fn) => node.addEventListener(type, fn, { signal });
  const hide = () => {
    peek.hidden = true;
  };
  function show() {
    if (reader.open || innerWidth < 680 || innerHeight < 460) return;
    const box = link.getBoundingClientRect();
    peek.hidden = false;
    const w = peek.offsetWidth,
      h = peek.offsetHeight;
    const left =
      box.right + w + 32 < innerWidth ? box.right + 20 : box.left - w - 20;
    peek.style.left = Math.max(12, left) + "px";
    peek.style.top =
      Math.max(90, Math.min(innerHeight - h - 14, box.top - h * 0.55)) + "px";
  }
  on(link, "pointerenter", (e) => {
    if (e.pointerType === "mouse") show();
  });
  on(link, "focus", () => {
    if (link.matches(":focus-visible")) show();
  });
  on(link, "blur", hide);
  on(link, "pointerleave", hide);
  on(window, "scroll", hide);
  on(window, "resize", hide);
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
