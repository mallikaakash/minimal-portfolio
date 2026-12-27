// GitHub pairs each dated cell with a separate accessible tooltip by id.
export function parseCalendar(html) {
  const counts = new Map();
  for (const [, id, n] of html.matchAll(
    /<tool-tip\b[^>]*\bfor="(contribution-day-[^"]+)"[^>]*>\s*(No|[\d,]+) contributions? on /gi,
  )) {
    counts.set(id, n === "No" ? 0 : Number(n.replaceAll(",", "")));
  }
  const days = [];
  for (const [cell] of html.matchAll(/<td\b[^>]*\bdata-date="[^"]+"[^>]*>/g)) {
    const date = cell.match(/data-date="([\d-]+)"/)?.[1];
    const count = counts.get(cell.match(/\bid="([^"]+)"/)?.[1]);
    const level = cell.match(/data-level="([0-4])"/)?.[1];
    if (date && Number.isInteger(count) && level)
      days.push({ date, count, level: Number(level) });
  }
  days.sort((a, b) => a.date.localeCompare(b.date));
  if (
    days.length < 365 ||
    days.length > 372 ||
    days.some(
      (d, i) => Date.parse(d.date) !== Date.parse(days[0].date) + 86400000 * i,
    )
  )
    throw Error("Incomplete GitHub calendar");
  const headline = html.match(
    /id="js-contribution-activity-description"[^>]*>\s*([\d,]+)\s+contributions?/,
  );
  // GitHub's profile total can differ from the sum of its displayed day cells.
  const total = headline
    ? Number(headline[1].replaceAll(",", ""))
    : days.reduce((n, d) => n + d.count, 0);
  return { total, days };
}
