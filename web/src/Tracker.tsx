// The main page. It remembers which day, year, stat and site are picked, and passes them to the pieces.
import { useState } from "react";
import { Animal } from "./Animal.tsx";
import { dayKey, total, type Days, type Stat } from "./data.ts";
import { DayPanel } from "./DayPanel.tsx";
import { Heatmap } from "./Heatmap.tsx";
import { Stats } from "./Stats.tsx";

const yearOf = (day: string) => Number(day.slice(0, 4));

type Props = { days: Days; username?: string | null; animal: string };

export function Tracker({ days, username, animal }: Props) {
  const today = dayKey(new Date());
  const [selected, setSelected] = useState(today);
  const [year, setYear] = useState(yearOf(today));
  const [stat, setStat] = useState<Stat>("time");
  const [site, setSite] = useState(""); // "" = every site

  const years = [...new Set([yearOf(today), year, ...Object.keys(days).map(yearOf)])].sort((a, b) => b - a);

  // The site menu lists this year's top 20 for the chosen stat, leaving out sites that have none of it.
  const sums: Record<string, number> = {};
  for (const [key, day] of Object.entries(days)) {
    if (yearOf(key) !== year) continue;
    for (const name of Object.keys(day)) sums[name] = (sums[name] ?? 0) + total(day, stat, name);
  }
  const sites = Object.keys(sums).filter((s) => sums[s] > 0).sort((a, b) => sums[b] - sums[a]).slice(0, 20);
  const shownSite = sites.includes(site) ? site : "";

  function select(day: string) {
    setSelected(day);
    setYear(yearOf(day));
  }

  return (
    <main className="tracker">
      <header className="who">
        <h2>{username ?? "anonymous seal"} <Animal name={animal} /></h2>
        {!username && <p>log in to save data and add friends!</p>}
      </header>
      <Stats days={days} site={shownSite} />

      <nav className="years">
        {years.map((y) => (
          <button key={y} className="link" aria-pressed={y === year} onClick={() => setYear(y)}>{y}</button>
        ))}
      </nav>

      <section className="chart">
        <Heatmap days={days} year={year} stat={stat} site={shownSite} selected={selected} onSelect={select} />
        <div className="controls">
          <select aria-label="what to show" value={stat} onChange={(e) => setStat(e.target.value as Stat)}>
            <option value="time">time</option>
            <option value="scroll">distance scrolled</option>
            <option value="background">background listening</option>
          </select>
          <select aria-label="which site" value={shownSite} onChange={(e) => setSite(e.target.value)}>
            <option value="">all sites</option>
            {sites.map((s) => <option key={s}>{s}</option>)}
          </select>
          <span className="legend">
            less {[0, 1, 2, 3, 4].map((n) => <i key={n} className={`cell level${n}`} />)} more
          </span>
        </div>
      </section>

      <DayPanel key={selected} date={selected} day={days[selected]} onSelect={select} />
    </main>
  );
}