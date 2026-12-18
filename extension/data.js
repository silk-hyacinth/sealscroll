// Lists everything background.js has stored, newest day first.

function fmtTime(s) {
  if (s >= 3600) return `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m`;
  if (s >= 60) return `${Math.floor(s / 60)}m`;
  return `${s}s`;
}

// 96 CSS pixels = 1 inch, so this is "screen distance", not exact for every monitor.
function fmtScroll(px) {
  return px ? `${((px / 96) * 0.0254).toFixed(1)} m` : "";
}

function el(tag, text) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
}

chrome.storage.local.get(null).then((all) => {
  const main = document.getElementById("days");
  const days = Object.keys(all).filter((k) => /^\d{4}-\d{2}-\d{2}$/.test(k)).sort().reverse();

  if (!days.length) {
    main.append(el("p", "No data yet. Browse for a bit and check back."));
    return;
  }

  for (const day of days) {
    const sites = Object.entries(all[day]).sort((a, b) => b[1].time - a[1].time);
    const total = sites.reduce((sum, [, v]) => sum + v.time, 0);

    const h2 = el("h2", day + " ");
    h2.append(el("span", fmtTime(total)));
    main.append(h2);

    const table = el("table");
    for (const [domain, v] of sites) {
      const tr = el("tr");
      tr.append(el("td", domain), el("td", fmtScroll(v.scroll)), el("td", fmtTime(v.time)));
      table.append(tr);
    }
    main.append(table);
  }
});
