// The all time totals above the heatmap, for every site or just the chosen one.
import { format, meters, total, type Days } from "./data.ts";

// biggest first, in meters
const THINGS: [number, string][] = [
  [42195, "marathons"],
  [8849, "Mount Everests"],
  [2737, "Golden Gate Bridges"],
  [330, "Eiffel Towers"],
  [91.4, "football fields"],
  [25, "blue whales"],
  [1.7, "seals, nose to tail"],
];

export function Stats({ days, site }: { days: Days; site: string }) {
  const all = Object.values(days);
  const time = all.reduce((sum, day) => sum + total(day, "time", site), 0);
  const scroll = all.reduce((sum, day) => sum + total(day, "scroll", site), 0);

  // the biggest thing you've scrolled at least one of
  const thing = THINGS.find(([size]) => meters(scroll) >= size);

  return (
    <section className="stats">
      <small>{site ? `all time, ${site}:` : "all time totals, all sites:"}</small>
      <div><strong>{format("time", time)}</strong> online</div>
      {/* scrolling is only measured on social sites, so other sites don't show it */}
      {(scroll > 0 || !site) && (
        <div>
          <strong>{format("scroll", scroll)}</strong> scrolled
          {thing && ` (that's ${(meters(scroll) / thing[0]).toFixed(1)} ${thing[1]}!)`}
        </div>
      )}
    </section>
  );
}