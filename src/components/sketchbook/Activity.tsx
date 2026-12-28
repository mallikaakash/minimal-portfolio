"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import snapshot from "@/content/github-snapshot.json";

const months = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
function describe(date: string, count: number) {
  const [, m, d] = date.split("-").map(Number);
  return (
    count +
    " contribution" +
    (count === 1 ? "" : "s") +
    " on " +
    d +
    " " +
    months[m - 1]
  );
}
export function Activity() {
  const [calendar, setCalendar] = useState(snapshot);
  const [selected, setSelected] = useState<number | null>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const { days, total } = calendar;
  const offset = new Date(days[0].date).getUTCDay();
  const columns = Math.ceil((offset + days.length) / 7);
  const last = days[days.length - 1];
  useEffect(() => {
    const controller = new AbortController();
    const day = 86_400_000;
    let nextRefresh = 0;
    async function refresh() {
      if (document.hidden || Date.now() < nextRefresh) return;
      nextRefresh = Date.now() + day;
      try {
        const response = await fetch("/api/contributions", {
          signal: controller.signal,
          cache: "no-store",
        });
        if (!response.ok) return;
        const data = await response.json();
        if (data?.days?.length >= 365 && !controller.signal.aborted) {
          setCalendar((current) =>
            data.days.at(-1).date >= current.days.at(-1)!.date ? data : current,
          );
        }
      } catch {
        // Keep the latest successful calendar, initially the bundled snapshot.
      }
    }
    void refresh();
    const timer = window.setInterval(refresh, day);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
      controller.abort();
    };
  }, []);
  useEffect(() => {
    const el = viewport.current!;
    el.scrollLeft = el.scrollWidth;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio >= 0.4) {
          // On phones, the first visible week is partway through the year.
          const first = Math.floor((el.scrollLeft / el.scrollWidth) * columns);
          el.style.setProperty("--week-offset", first * 35 + "ms");
          el.dataset.visible = "";
          observer.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [last.date, columns]);
  return (
    <div className="activity" role="group" aria-label="GitHub contributions">
      <div className="activityHeader">
        <a href="https://github.com/mallikaakash">
          GitHub <span>@mallikaakash</span>
        </a>
        <span>{total.toLocaleString("en-US")} contributions</span>
      </div>
      <div
        className="activityViewport"
        ref={viewport}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") setSelected(null);
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setSelected(null);
        }}
      >
        <div
          className="inkGrid"
          style={{ gridTemplateColumns: "repeat(" + columns + ",1fr)" }}
        >
          {days.map(({ date }, i) => {
            const col = Math.floor((offset + i) / 7);
            return date.endsWith("-01") && col < columns - 1 ? (
              <span key={date} style={{ gridColumn: col + 1, gridRow: 1 }}>
                {months[Number(date.slice(5, 7)) - 1]}
              </span>
            ) : null;
          })}
          {days.map(({ date, count, level }, i) => {
            const col = Math.floor((offset + i) / 7);
            return (
              <button
                key={date}
                data-level={level}
                type="button"
                aria-label={describe(date, count)}
                tabIndex={i === (selected ?? days.length - 1) ? 0 : -1}
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") setSelected(i);
                }}
                data-selected={selected === i || undefined}
                onFocus={() => setSelected(i)}
                onClick={() => setSelected(i)}
                onKeyDown={(e) => {
                  const delta: Record<string, number> = {
                    ArrowRight: 7,
                    ArrowLeft: -7,
                    ArrowUp: -1,
                    ArrowDown: 1,
                    Home: -i,
                    End: days.length - 1 - i,
                  };
                  if (!Object.hasOwn(delta, e.key)) return;
                  e.preventDefault();
                  const next = Math.min(
                    days.length - 1,
                    Math.max(0, i + delta[e.key]),
                  );
                  viewport.current?.querySelectorAll("button")[next].focus();
                }}
                style={
                  {
                    gridColumn: col + 1,
                    gridRow: ((offset + i) % 7) + 2,
                    "--lag": col * 35 + ((i * 47) % 34) + "ms",
                    "--tilt": ((i * 13) % 11) - 5 + "deg",
                  } as CSSProperties
                }
              />
            );
          })}
        </div>
      </div>
      <div className="activityFoot">
        <span>
          {selected === null || !days[selected]
            ? "Year ending " +
              Number(last.date.slice(-2)) +
              " " +
              months[Number(last.date.slice(5, 7)) - 1] +
              " " +
              last.date.slice(0, 4)
            : describe(days[selected].date, days[selected].count)}
        </span>
        <span aria-hidden="true">
          Less{" "}
          {[0, 1, 2, 3, 4].map((level) => (
            <i key={level} data-level={level} />
          ))}{" "}
          More
        </span>
      </div>
    </div>
  );
}
