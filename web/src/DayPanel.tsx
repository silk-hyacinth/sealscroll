// The list beside the heatmap, showing every site from one day.
import { dayKey, dayName, format, total, type Day } from "./data.ts";

type Props = { date: string; day: Day | undefined; onSelect: (day: string) => void };

// Not quite 24 hours, because a few 15-second heartbeats always go missing.
const ALL_DAY = 23.9 * 3600;

export function DayPanel({ date, day = {}, onSelect }: Props) {
  const sites = Object.entries(day).sort(([, a], [, b]) => b.time - a.time || b.background - a.background);
  const time = total(day, "time");

  let summary = `${format("time", time)} total`;
  if (!sites.length) summary = "such empty. good job!";
  else if (time >= ALL_DAY) summary = "24h total (wow!)";

  function move(by: number) {
    const d = new Date(`${date}T00:00`);
    d.setDate(d.getDate() + by);
    onSelect(dayKey(d));
  }

  return (
    <aside className="day">
      <header>
        <button onClick={() => move(-1)} aria-label="day before">‹</button>
        <h2>{dayName(date)}</h2>
        <button onClick={() => move(1)} aria-label="day after" disabled={date >= dayKey(new Date())}>›</button>
      </header>
      <p>{summary}</p>

      <ul className="scrolls">
        {sites.map(([site, t]) => (
          <li key={site}>
            <b>{site}</b>
            <span>{t.time > 0 && format("time", t.time)}</span>
            <small>
              {[
                t.scroll > 0 && `${format("scroll", t.scroll)} scrolled`,
                t.background > 0 && `${format("background", t.background)} in background`,
              ].filter(Boolean).join(", ")}
            </small>
          </li>
        ))}
      </ul>
    </aside>
  );
}