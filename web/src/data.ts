// Gets your data from the extension or your account, and has small helpers for adding it up and showing it.
import { askExtension } from "./extension.ts";

export type Totals = { time: number; scroll: number; background: number };
export type Stat = keyof Totals;
export type Day = Record<string, Totals>; // "reddit.com" -> its totals
export type Days = Record<string, Day>; // "2026-12-18" -> that day's sites
export type Hours = Record<string, Record<string, number[]>>; // "2026" -> "reddit.com" -> seconds in each hour, from 12am
export type Usage = { days: Days; hours: Hours };

// What's in your account, from every computer you use. The extension uploads first, so it's up to date.
export async function loadAccountUsage(): Promise<Usage | null> {
  const uploaded = await askExtension({ type: "loggedIn" });
  if (!uploaded) {
    // If the extension is here but couldn't upload, its own data is the most complete.
    const local = await loadLocalUsage();
    if (local) return local;
  }
  try {
    const res = await fetch("/api/usage");
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

// Everything the extension has saved on this computer, or null if it isn't here.
export async function loadLocalUsage(): Promise<Usage | null> {
  const saved: Record<string, Day> | null = await askExtension({ type: "getUsage" });
  if (!saved) return null;

  // Saved by hour ("2026-12-18T14"), or by whole day in older versions, and adds up per day and per hour of the year
  const days: Days = {};
  const hours: Hours = {};
  for (const [key, sites] of Object.entries(saved)) {
    if (!/^\d{4}-\d{2}-\d{2}(T\d{2})?$/.test(key)) continue;
    const day = (days[key.slice(0, 10)] ??= {});
    const year = (hours[key.slice(0, 4)] ??= {});
    for (const [site, t] of Object.entries(sites)) {
      const sum = (day[site] ??= { time: 0, scroll: 0, background: 0 });
      sum.time += t.time;
      sum.scroll += t.scroll;
      sum.background += t.background ?? 0;
      if (key.length > 10 && t.time > 0) (year[site] ??= Array(24).fill(0))[Number(key.slice(11))] += t.time;
    }
  }
  return { days, hours };
}

// Says which sites to count, such as only reddit.com or only games.
export type Picked = (site: string) => boolean;

// One day's total for a stat, for every site or just the picked ones.
export function total(day: Day | undefined, stat: Stat, picked: Picked = () => true) {
  return Object.entries(day ?? {}).reduce((sum, [site, t]) => (picked(site) ? sum + t[stat] : sum), 0);
}

// Date -> "2026-12-18", in local time
export function dayKey(d: Date) {
  const two = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
}

// "2026-12-18" -> "Fri, Dec 18"
export function dayName(key: string) {
  return new Date(`${key}T00:00`).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

// 96 CSS pixels = 1 inch, so this is screen distance, not exact for every monitor.
export const meters = (px: number) => (px / 96) * 0.0254;

export function format(stat: Stat, n: number) {
  if (stat === "scroll") {
    const m = meters(n);
    return m >= 1000 ? `${(m / 1000).toFixed(2)} km` : `${Math.round(m)} m`;
  }
  if (n >= 3600) return `${Math.floor(n / 3600)}h ${Math.floor((n % 3600) / 60)}m`;
  return n >= 60 ? `${Math.floor(n / 60)}m` : `${n}s`;
}