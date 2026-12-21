// The local data section of settings, listing everything the extension has saved on this computer.
import { useEffect, useState } from "react";
import { dayName, format, loadLocalUsage, total, type Days } from "./data.ts";
import { STORE_URL } from "./extension.ts";

export function LocalData() {
  const [days, setDays] = useState<Days | null>(); // undefined while loading, null if there's no extension

  useEffect(() => {
    loadLocalUsage().then((usage) => setDays(usage && usage.days));
  }, []);

  if (days === undefined) return null;
  if (!days) return <p>Can't find the <a href={STORE_URL} target="_blank">sealscroll extension</a>, which is where your data is kept.</p>;

  const dates = Object.keys(days).sort().reverse(); // newest first
  if (!dates.length) return <p>No data yet. Browse for a bit and check back.</p>;

  return dates.map((date) => (
    <section key={date} className="saved-day">
      <h3>
        {dayName(date)}, {date.slice(0, 4)} <span>{format("time", total(days[date], "time"))}</span>
      </h3>
      <table>
        <tbody>
          {Object.entries(days[date])
            .sort(([, a], [, b]) => b.time - a.time || b.background - a.background)
            .map(([site, t]) => (
              <tr key={site}>
                <td>{site}</td>
                <td>{t.background > 0 && `${format("background", t.background)} bg`}</td>
                <td>{t.scroll > 0 && format("scroll", t.scroll)}</td>
                <td>{t.time > 0 && format("time", t.time)}</td>
              </tr>
            ))}
        </tbody>
      </table>
    </section>
  ));
}
