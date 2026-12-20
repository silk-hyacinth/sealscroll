// The list of themes people can pick. To add one, write a file like sunset.ts and add it to "themes".
import { flat } from "./flat.ts";
import { sunset } from "./sunset.ts";
import { winterCliffs } from "./winterCliffs.ts";

// What a theme gets to draw with. Everything is measured in art pixels, which are 3 or 4 screen pixels wide.
export type Art = {
  width: number;
  horizon: number; // the row where the water starts, counting down from the top of the page
  tick: number; // goes up by one twice a second
  box: (x: number, y: number, w: number, h: number, color: string) => void;
  sprite: (rows: string[], x: number, y: number) => void;
};

export type Sea = { line: string; body: string; deep: string; streak: string; foam: string };

export type Theme = {
  // Replaces any of the variables at the top of style.css. It's given the picked color, which only "flat" uses.
  colors: (color: string) => Record<string, string>;
  sea?: Sea;
  behind?: (art: Art) => void; // drawn behind the seals and water
  inFront?: (art: Art) => void; // drawn on top of the water
  onSeal?: (art: Art, x: number, y: number) => void; // drawn on top of the flying seal, whose corner is at x, y
  hideSwimmer?: boolean; // leaves out the swimming seal
};

export const themes: Record<string, Theme> = {
  flat,
  sunset,
  "winter cliffs": winterCliffs,
};

// Uses flat if there's no theme with that name, such as one that was removed.
export const findTheme = (name: string) => (Object.hasOwn(themes, name) ? themes[name] : themes.flat);
