"use client";
import { useEffect, useRef, type ReactNode } from "react";
export function Sketchbook({
  mode,
  children,
}: {
  mode: "portfolio" | "notebook" | "article";
  children: ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current!;
    const controller = new AbortController();
    const { signal } = controller;
    async function start() {
      if (mode === "portfolio") {
        const type = new URLSearchParams(location.search).get("type");
        el.dataset.reading = type === "Kalam" ? "Kalam" : "Hand";
      }
      const original = new Image();
      if (mode === "portfolio") original.src = "/sketchbook/desk.png";
      const runtime =
        mode === "portfolio"
          ? import("./portfolio-motion")
          : import("./notebook-motion");
      const [module] = await Promise.all([
        runtime,
        mode === "portfolio" && document.fonts.load("1em Kalam"),
        el.querySelector<HTMLImageElement>(".shelf .tree")?.decode(),
        document.fonts.load("1em Title"),
        document.fonts.load("1em Hand"),
        mode === "portfolio" ? original.decode() : undefined,
      ]);
      if (!signal.aborted) module.mount(el, original, signal);
    }
    // Mount draws the initial frame synchronously. Reveal it in the same paint,
    // or keep the static content accessible if an asset failed to load.
    start()
      .catch((error) =>
        console.error("Sketchbook animation unavailable", error),
      )
      .finally(() => {
        if (!signal.aborted) el.dataset.inkReady = "";
      });
    return () => controller.abort();
  }, [mode]);
  return (
    <div className={mode === "portfolio" ? "portfolio" : "notebook"} ref={root}>
      {children}
      {mode === "portfolio" && (
        <div className="typeOptions" role="group" aria-label="Choose intro and experience handwriting">
          {["Hand", "Kalam"].map((name) => (
            <button type="button" key={name} data-font={name}>
              {name === "Hand" ? "Patrick Hand" : name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
