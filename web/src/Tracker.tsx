// Someone's stats, heatmap or hour bars, and day list, for the main page and for other people's pages.
// It remembers which day, year, stat, category and site are picked, and passes them to the pieces.
import { useState, type ReactNode } from "react";
import { Animal, type AnimalLook } from "./Animal.tsx";
import { CATEGORIES, categoryOf } from "./categories.ts";
import { dayKey, type Days, type Hours, type Stat } from "./data.ts";
import { DayPanel } from "./DayPanel.tsx";
import { Heatmap } from "./Heatmap.tsx";
import { HourBars } from "./HourBars.tsx";
import { Stats } from "./Stats.tsx";

const yearOf = (day: string) => Number(day.slice(0, 4));

type Props = {
  days: Days;
  hours?: Hours; // without it there's no time of day option
  username?: string | null;
  look: AnimalLook;
  note?: ReactNode; // goes under the username
  children?: ReactNode; // goes under the heatmap
  onlyTotal?: boolean; // leaves out the category and site menus, because there's nothing to pick from
};

export function Tracker({ days, hours, username, look, note, children, onlyTotal }: Props) {
  const today = dayKey(new Date());
  const [selected, setSelected] = useState(today);
  const [year, setYear] = useState(yearOf(today));
  const [shows, setShows] = useState<Stat | "hours">("time"); // "hours" is the time of day bars
  const stat = shows === "hours" ? "time" : shows;
  const [category, setCategory] = useState(""); // "" = every category
  const [site, setSite] = useState(""); // "" = every site in that category

  const years = [...new Set([yearOf(today), year, ...Object.keys(days).map(yearOf)])].sort((a, b) => b - a);

  // The site menu lists this year's top 20 in the category for the chosen stat, leaving out sites that have none of it.
  const sums: Record<string, number> = {};
  for (const [key, day] of Object.entries(days)) {
    if (yearOf(key) !== year) continue;
    for (const [name, t] of Object.entries(day)) {
      if (!category || categoryOf(name) === category) sums[name] = (sums[name] ?? 0) + t[stat];
    }
  }
  const sites = Object.keys(sums).filter((s) => sums[s] > 0).sort((a, b) => sums[b] - sums[a]).slice(0, 20);
  const shownSite = sites.includes(site) ? site : "";

  function picked(name: string) {
    if (shownSite) return name === shownSite;
    return !category || categoryOf(name) === category;
  }

  const shown = shownSite || category;

  function pickCategory(name: string) {
    setCategory(name);
    setSite("");
  }

  function select(day: string) {
    setSelected(day);
    setYear(yearOf(day));
  }

  return (
    <main className="tracker">
      <header className="who">
        <h2>{username ?? "anonymous seal"} <Animal look={look} /></h2>
        {note}
      </header>
      <Stats days={days} picked={picked} label={shown === "other" ? "other sites" : shown} />

      <nav className="years">
        {years.map((y) => (
          <button key={y} className="link" aria-pressed={y === year} onClick={() => setYear(y)}>{y}</button>
        ))}
      </nav>

      <section className="chart">
        {shows === "hours" ? (
          <HourBars hours={hours?.[year] ?? {}} picked={picked} />
        ) : (
          <Heatmap days={days} year={year} stat={stat} picked={picked} selected={selected} onSelect={select} />
        )}
        <div className="controls">
          <select aria-label="what to show" value={shows} onChange={(e) => setShows(e.target.value as Stat | "hours")}>
            <option value="time">total time</option>
            {hours && <option value="hours">time of day</option>}
            <option value="scroll">distance scrolled</option>
            <option value="background">background listening</option>
          </select>
          {!onlyTotal && (
            <>
              <select aria-label="which category" value={category} onChange={(e) => pickCategory(e.target.value)}>
                <option value="">all categories</option>
                {CATEGORIES.map(([name]) => <option key={name}>{name}</option>)}
              </select>
              <select aria-label="which site" value={shownSite} onChange={(e) => setSite(e.target.value)}>
                <option value="">all sites</option>
                {sites.map((s) => <option key={s}>{s}</option>)}
              </select>
            </>
          )}
          {shows !== "hours" && (
            <span className="legend">
              less {[0, 1, 2, 3, 4].map((n) => <i key={n} className={`cell level${n}`} />)} more
            </span>
          )}
        </div>
      </section>

      <DayPanel key={selected} date={selected} day={days[selected]} onSelect={select} />
      {children}
    </main>
  );
}