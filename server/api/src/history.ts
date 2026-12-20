// Adds up someone's history per day, and makes the version of it that other people are allowed to see.
import "../../../extension/categories.js";
import { sql } from "./db.ts";

const categoryOf: (site: string) => string = (globalThis as any).categoryOf;

type Totals = { time: number; scroll: number; background: number };
type Days = Record<string, Record<string, Totals>>; // { "2026-12-18": { "reddit.com": { time, scroll, background } } }

// Everything someone has uploaded, added up across their devices.
export async function loadDays(userId: string): Promise<Days> {
  const rows = await sql`
    select day::text, domain, sum(seconds)::int as time, sum(scroll_px)::float8 as scroll,
           sum(background_seconds)::int as background
    from usage
    where user_id = ${userId}
    group by day, domain
  `;

  const days: Days = {};
  for (const { day, domain, time, scroll, background } of rows) (days[day] ??= {})[domain] = { time, scroll, background };
  return days;
}

export const CATEGORIES = ["social media", "games", "productivity", "other"];

// What someone picked under "what can friends see?" in settings.
export type Sharing = { onlyTotal: boolean; shown: string[] };

// Adds up the sites that other people shouldn't see by name. They go into a total for their category, like
// "productivity", or everything goes into one total called "all sites".
export function hideSites(days: Days, { onlyTotal, shown }: Sharing): Days {
  function nameFor(site: string) {
    if (onlyTotal) return "all sites";
    const category = categoryOf(site);
    return shown.includes(category) ? site : category;
  }

  const shared: Days = {};
  for (const [day, sites] of Object.entries(days)) {
    shared[day] = {};
    for (const [site, t] of Object.entries(sites)) {
      const sum = (shared[day][nameFor(site)] ??= { time: 0, scroll: 0, background: 0 });
      sum.time += t.time;
      sum.scroll += t.scroll;
      sum.background += t.background;
    }
  }
  return shared;
}
