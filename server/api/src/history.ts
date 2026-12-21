// Adds up someone's history per day and per hour, and makes the version of it that other people are allowed to see.
import "../../../extension/categories.js";
import { sql } from "./db.ts";

const categoryOf: (site: string) => string = (globalThis as any).categoryOf;

type Totals = { time: number; scroll: number; background: number };
type Days = Record<string, Record<string, Totals>>; // { "2026-12-18": { "reddit.com": { time, scroll, background } } }
type Hours = Record<string, Record<string, number[]>>; // { "2026": { "reddit.com": [seconds from 12am to 1am, ..., 11pm to 12am] } }
export type Usage = { days: Days; hours: Hours };

// Everything someone has uploaded, added up across their devices.
export async function loadUsage(userId: string): Promise<Usage> {
  const [dayRows, hourRows] = await Promise.all([
    sql`
      select day::text, domain, sum(seconds)::int as time, sum(scroll_px)::float8 as scroll,
             sum(background_seconds)::int as background
      from usage
      where user_id = ${userId}
      group by day, domain
    `,
    // Hour -1 is a whole day from the first version of the extension, so it can't go in any hour.
    sql`
      select left(day::text, 4) as year, hour, domain, sum(seconds)::int as time
      from usage
      where user_id = ${userId} and hour >= 0
      group by year, hour, domain
      having sum(seconds) > 0
    `,
  ]);

  const days: Days = {};
  for (const { day, domain, time, scroll, background } of dayRows) (days[day] ??= {})[domain] = { time, scroll, background };
  const hours: Hours = {};
  for (const { year, hour, domain, time } of hourRows) ((hours[year] ??= {})[domain] ??= Array(24).fill(0))[hour] = time;
  return { days, hours };
}

export const CATEGORIES = ["social media", "games", "productivity", "other"];

// What someone picked under "what can friends see?" in settings.
export type Sharing = { onlyTotal: boolean; shown: string[] };

// Adds up the sites that other people shouldn't see by name. They go into a total for their category, like
// "productivity", or everything goes into one total called "all sites".
export function hideSites({ days, hours }: Usage, { onlyTotal, shown }: Sharing): Usage {
  function nameFor(site: string) {
    if (onlyTotal) return "all sites";
    const category = categoryOf(site);
    return shown.includes(category) ? site : category;
  }

  const shared: Usage = { days: {}, hours: {} };
  for (const [day, sites] of Object.entries(days)) {
    shared.days[day] = {};
    for (const [site, t] of Object.entries(sites)) {
      const sum = (shared.days[day][nameFor(site)] ??= { time: 0, scroll: 0, background: 0 });
      sum.time += t.time;
      sum.scroll += t.scroll;
      sum.background += t.background;
    }
  }
  for (const [year, sites] of Object.entries(hours)) {
    shared.hours[year] = {};
    for (const [site, seconds] of Object.entries(sites)) {
      const sum = (shared.hours[year][nameFor(site)] ??= Array(24).fill(0));
      seconds.forEach((s, hour) => (sum[hour] += s));
    }
  }
  return shared;
}
