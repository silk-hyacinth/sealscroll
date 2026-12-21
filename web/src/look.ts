// The chosen theme and animal, remembered in this browser. The extension gets a copy of the theme for its popup.
import { askExtension } from "./extension.ts";
import { ANIMALS } from "./sprites.ts";
import { FLAT_COLORS } from "./themes/flat.ts";
import { findTheme, themes } from "./themes/index.ts";

export type Look = {
  theme: string;
  color: string; // only used by the flat theme
  animal: string; // a name from sprites.ts, or "custom" for their own drawing
  drawing: string | null; // kept even while another animal is picked
};

const DEFAULT_THEME = "frozen sea"; // what people see before they pick one

export function savedLook(): Look {
  const theme = localStorage.getItem("theme") ?? "";
  const animal = localStorage.getItem("animal") ?? "";
  const drawing = localStorage.getItem("drawing");
  return {
    theme: theme in themes ? theme : DEFAULT_THEME,
    color: localStorage.getItem("color") ?? FLAT_COLORS[0],
    animal: animal in ANIMALS || (animal === "custom" && drawing) ? animal : "puffin",
    drawing,
  };
}

export function rememberLook(look: Look) {
  localStorage.setItem("theme", look.theme);
  localStorage.setItem("color", look.color);
  localStorage.setItem("animal", look.animal);
  if (look.drawing) localStorage.setItem("drawing", look.drawing);
  else localStorage.removeItem("drawing");
  shareTheme(look);
}

// Gives the extension a copy of the theme for its popup. The website does this every time it opens too,
// so the popup catches up even if the extension was installed after the theme was picked.
export function shareTheme(look: Look) {
  askExtension({ type: "setTheme", theme: look.theme, color: look.color, ink: variables(look)["--ink"] ?? "#3d4250" });
}

// Puts the theme's colors on the page, in place of the ones at the top of style.css.
export function applyLook(look: Look) {
  const root = document.documentElement;
  root.removeAttribute("style");
  for (const [name, value] of Object.entries(variables(look))) root.style.setProperty(name, value);
}

const variables = (look: Look) => findTheme(look.theme).colors(look.color);
