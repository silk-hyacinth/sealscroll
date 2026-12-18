// Loaded first on every page: applies the saved theme before anything is drawn.
// Themes: "blue" (default), "cream", "sunset". Colors live in style.css.
let THEME = "blue";
try {
  THEME = localStorage.getItem("theme") || THEME;
} catch {}
document.documentElement.dataset.theme = THEME;
