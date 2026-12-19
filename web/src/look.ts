// The chosen theme and animal, remembered in this browser. The extension gets a copy of the theme for its popup.
import { askExtension } from "./extension.ts";
import { ANIMALS } from "./sprites.ts";
import { FLAT_COLORS } from "./themes/flat.ts";
import { themes } from "./themes/index.ts";

export type Look = {
  theme: string;
  color: string; // only used by the flat theme
  animal: string;
};

export function savedLook(): Look {
  const theme = localStorage.getItem("theme") ?? "";
  const animal = localStorage.getItem("animal") ?? "";
  return {
    theme: theme in themes ? theme : "flat",
    color: localStorage.getItem("color") ?? FLAT_COLORS[0],
    animal: animal in ANIMALS ? animal : "puffin",
  };
}

export function rememberLook(look: Look) {
  localStorage.setItem("theme", look.theme);
  localStorage.setItem("color", look.color);
  localStorage.setItem("animal", look.animal);
  askExtension({ type: "setTheme", theme: look.theme, color: look.color, ink: variables(look)["--ink"] ?? "#3d4250" });
}

// Puts the theme's colors on the page, in place of the ones at the top of style.css.
export function applyLook(look: Look) {
  const root = document.documentElement;
  root.removeAttribute("style");
  for (const [name, value] of Object.entries(variables(look))) root.style.setProperty(name, value);
}

const variables = (look: Look) => (themes[look.theme] ?? themes.flat).colors(look.color);
