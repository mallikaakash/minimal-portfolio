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
      const original = new Image();
      if (mode === "portfolio") original.src = "/sketchbook/desk.png";
      const shelf = el.querySelector<HTMLImageElement>(".shelf img");
      const runtime =
        mode === "portfolio"
          ? import("./portfolio-motion")
          : import("./notebook-motion");
      const [module] = await Promise.all([
        runtime,
        document.fonts.load("1em Title"),
        document.fonts.load("1em Hand"),
        mode === "portfolio" ? original.decode() : undefined,
        shelf?.decode(),
      ]);
      if (!signal.aborted) module.mount(el, original, signal);
    }
    // Mount draws the initial frame synchronously. Reveal it in the same paint,
    // or keep the static content accessible if an asset failed to load.
    start()
      .catch((error) => console.error("Sketchbook animation unavailable", error))
      .finally(() => {
        if (!signal.aborted) el.dataset.inkReady = "";
      });
    return () => controller.abort();
  }, [mode]);
  return (
    <div className={mode === "portfolio" ? "portfolio" : "notebook"} ref={root}>
      {children}
    </div>
  );
}
