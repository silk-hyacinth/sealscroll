// Writes times and distances the way people read them.

export function formatTime(s) {
  if (s >= 3600) return `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m`;
  if (s >= 60) return `${Math.floor(s / 60)}m`;
  return `${s}s`;
}

// 96 CSS pixels = 1 inch, so this is screen distance, not exact for every monitor.
export function formatScroll(px) {
  const m = (px / 96) * 0.0254;
  return m >= 1000 ? `${(m / 1000).toFixed(2)} km` : `${Math.round(m)} m`;
}
