// One year's time as 24 bars, one for each hour of the day, in the same spot and colors as the heatmap.
import type { CSSProperties } from "react";
import { format, type Picked } from "./data.ts";

// 0 -> "12am", 13 -> "1pm"
const clock = (hour: number) => `${hour % 12 || 12}${hour % 24 < 12 ? "am" : "pm"}`;

// 18 -> "6–7pm", 11 -> "11am–12pm"
function span(hour: number) {
  const [from, to] = [clock(hour), clock(hour + 1)];
  return from.slice(-2) === to.slice(-2) ? `${from.slice(0, -2)}–${to}` : `${from}–${to}`;
}

type Props = {
  hours: Record<string, number[]>; // "reddit.com" -> seconds in each hour
  picked: Picked;
};

export function HourBars({ hours, picked }: Props) {
  const seconds = Array<number>(24).fill(0);
  for (const [site, each] of Object.entries(hours)) {
    if (picked(site)) each.forEach((s, hour) => (seconds[hour] += s));
  }
  const all = seconds.reduce((a, b) => a + b, 0);
  const most = Math.max(...seconds);

  // Taller bars are darker, using the heatmap's colors 1 to 4.
  const level = (s: number) => (s ? Math.ceil((4 * s) / most) : 0);
  const percent = (s: number) => (s && s < all / 100 ? "<1%" : `${Math.round((100 * s) / (all || 1))}%`);

  return (
    <div className="hours">
      {seconds.map((s, hour) => {
        const tip = `${span(hour)} · ${percent(s)} of your doomscrolling · ${format("time", s)}`;
        const at = { "--at": `${((hour + 0.5) * 100) / 24}%` } as CSSProperties; // how far along the chart this hour is, for small screens
        return (
          <div key={hour} className="hour" style={at} data-tip={tip} aria-label={tip}>
            {s > 0 && <i className={`level${level(s)}`} style={{ height: `${(100 * s) / most}%` }} />}
          </div>
        );
      })}
      {/* Each time sits in the middle of the 3px gap where that hour starts, with 12am at both ends. */}
      {[0, 3, 6, 9, 12, 15, 18, 21, 24].map((hour) => (
        <span key={hour} style={{ left: `calc((100% + 3px) * ${hour / 24} - 1.5px)` }}>{clock(hour)}</span>
      ))}
    </div>
  );
}
