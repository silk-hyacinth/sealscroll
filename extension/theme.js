// Applies the theme picked on the website. Its colors are in style.css, except for the flat theme,
// where people pick their own.
const saved = await chrome.storage.local.get(["theme", "color", "ink"]);
export const THEME = saved.theme ?? "frozen sea"; // the same as the website, before anyone picks one

const root = document.documentElement;
root.dataset.theme = THEME;
if (THEME === "flat" && saved.color) {
  root.style.setProperty("--paper", saved.color);
  root.style.setProperty("--ink", saved.ink);
}
