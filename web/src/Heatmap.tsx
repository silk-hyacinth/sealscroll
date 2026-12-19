// The grid of days, with one column per week and darker squares for bigger days.
import { dayKey, dayName, format, total, type Days, type Picked, type Stat } from "./data.ts";

type Props = {
  days: Days;
  year: number;
  stat: Stat;
  picked: Picked;
  selected: string;
  onSelect: (day: string) => void;
};

export function Heatmap({ days, year, stat, picked, selected, onSelect }: Props) {
  const today = dayKey(new Date());
  const offset = new Date(year, 0, 1).getDay(); // 0 = the year starts on a Sunday

  // every day of the year, with its place in the grid: one column per week
  const cells = [];
  for (let d = new Date(year, 0, 1), i = offset; d.getFullYear() === year; d.setDate(d.getDate() + 1), i++) {
    const key = dayKey(d);
    cells.push({
      key,
      value: total(days[key], stat, picked),
      column: Math.floor(i / 7) + 2, // column 1 is the weekday names
      row: (i % 7) + 2, // row 1 is the month names
    });
  }

  // Colors go from 1 to 4 by comparing a day with the rest of the year, and 0 is for days with nothing.
  const used = cells.map((c) => c.value).filter((v) => v > 0);
  const level = (v: number) => (v ? Math.ceil((4 * used.filter((u) => u <= v).length) / used.length) : 0);

  return (
    <div className="heatmap">
      {["Mon", "Wed", "Fri"].map((name, i) => (
        <span key={name} style={{ gridColumn: 1, gridRow: i * 2 + 3 }}>{name}</span>
      ))}
      {cells.filter((c) => c.key.endsWith("-01")).map((c) => (
        <span key={c.key} style={{ gridColumn: `${c.column} / span 4`, gridRow: 1 }}>
          {new Date(`${c.key}T00:00`).toLocaleDateString("en-US", { month: "short" })}
        </span>
      ))}
      {cells.map((c) => (
        <button
          key={c.key}
          className={`cell level${level(c.value)}`}
          style={{ gridColumn: c.column, gridRow: c.row }}
          disabled={c.key > today}
          aria-pressed={c.key === selected}
          aria-label={`${dayName(c.key)}: ${format(stat, c.value)}`}
          data-tip={`${dayName(c.key)}: ${format(stat, c.value)}`}
          tabIndex={-1} // the arrows in the day panel do this job for keyboards
          onClick={() => onSelect(c.key)}
        />
      ))}
    </div>
  );
}