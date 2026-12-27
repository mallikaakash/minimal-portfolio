import { parseCalendar } from "@/lib/github-calendar.mjs";
import snapshot from "@/content/github-snapshot.json";

export async function GET() {
  try {
    const res = await fetch(
      "https://github.com/users/mallikaakash/contributions",
      { next: { revalidate: 3600 }, signal: AbortSignal.timeout(6000) },
    );
    if (res.ok) {
      const calendar = parseCalendar(await res.text());
      if (
        calendar.days[calendar.days.length - 1].date >=
        snapshot.days[snapshot.days.length - 1].date
      )
        return Response.json(calendar, {
          headers: {
            "Cache-Control":
              "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400",
          },
        });
    }
  } catch {
    // The page also embeds this dated snapshot for offline use.
  }
  return Response.json(snapshot, {
    headers: { "Cache-Control": "public, max-age=300" },
  });
}
