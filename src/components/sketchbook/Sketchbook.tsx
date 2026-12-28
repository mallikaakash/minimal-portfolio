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
      const drink = el.querySelector<HTMLImageElement>(".coffeeSticker img");
      const runtime =
        mode === "portfolio"
          ? import("./portfolio-motion")
          : import("./notebook-motion");
      const [module] = await Promise.all([
        runtime,
        drink?.decode().catch(() => {}),
        el.querySelector<HTMLImageElement>(".shelf .tree")?.decode(),
        document.fonts.load("1em Hand"),
        mode === "portfolio" ? original.decode() : undefined,
      ]);
      if (!signal.aborted) {
        if (drink?.naturalWidth) el.dataset.coffee = "";
        module.mount(el, original, signal);
      }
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
    </div>
  );
}
