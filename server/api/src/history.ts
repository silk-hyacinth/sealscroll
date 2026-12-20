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

// The categories whose sites other people see by name. Every other category is added up into one total,
// so a stranger sees "productivity" and never learns which sites were in it.
export const SEEN_BY_FRIENDS = ["social media", "games", "productivity"];
export const SEEN_BY_EVERYONE = ["social media", "games"];

export function hideSites(days: Days, seen: string[]): Days {
  const shared: Days = {};
  for (const [day, sites] of Object.entries(days)) {
    shared[day] = {};
    for (const [site, t] of Object.entries(sites)) {
      const category = categoryOf(site);
      const sum = (shared[day][seen.includes(category) ? site : category] ??= { time: 0, scroll: 0, background: 0 });
      sum.time += t.time;
      sum.scroll += t.scroll;
      sum.background += t.background;
    }
  }
  return shared;
}
