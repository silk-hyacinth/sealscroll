// Lists everything background.js has stored, added up per day, newest first.
import { formatScroll, formatTime } from "./format.js";

function el(tag, text) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
}

chrome.storage.local.get(null).then((all) => {
  const main = document.getElementById("days");

  // Keys are hours ("2026-12-18T14"), or whole days ("2026-12-18") from older versions.
  const byDay = {};
  for (const [key, data] of Object.entries(all)) {
    if (!/^\d{4}-\d{2}-\d{2}(T\d{2})?$/.test(key)) continue;
    const day = (byDay[key.slice(0, 10)] ??= {});
    for (const [domain, v] of Object.entries(data)) {
      const entry = (day[domain] ??= { time: 0, scroll: 0, background: 0 });
      entry.time += v.time;
      entry.scroll += v.scroll;
      entry.background += v.background ?? 0;
    }
  }
  const days = Object.keys(byDay).sort().reverse();

  if (!days.length) {
    main.append(el("p", "No data yet. Browse for a bit and check back."));
    return;
  }

  for (const day of days) {
    const sites = Object.entries(byDay[day]).sort(
      (a, b) => b[1].time - a[1].time || b[1].background - a[1].background
    );
    const total = sites.reduce((sum, [, v]) => sum + v.time, 0);

    const h2 = el("h2", day + " ");
    h2.append(el("span", formatTime(total)));
    main.append(h2);

    const table = el("table");
    for (const [domain, v] of sites) {
      const tr = el("tr");
      tr.append(
        el("td", domain),
        el("td", v.background ? `${formatTime(v.background)} bg` : ""),
        el("td", v.scroll ? formatScroll(v.scroll) : ""),
        el("td", v.time ? formatTime(v.time) : "")
      );
      table.append(tr);
    }
    main.append(table);
  }
});
