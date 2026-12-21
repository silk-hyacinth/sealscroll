// The list of themes people can pick. To add one, write a file like sunset.ts and add it to "themes".
import { beach } from "./beach.ts";
import { flat } from "./flat.ts";
import { frozenSea } from "./frozenSea.ts";
import { nightSky } from "./nightSky.ts";
import { sunset } from "./sunset.ts";
import { winterCliffs } from "./winterCliffs.ts";
import { winterStorm } from "./winterStorm.ts";

// What a theme gets to draw with. Everything is measured in art pixels, which are 3 or 4 screen pixels wide.
export type Art = {
  width: number;
  horizon: number; // the row where the water starts, counting down from the top of the page
  tick: number; // goes up by one twice a second
  time: number; // seconds since the page opened, for smoother movement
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
  fps?: number; // how many times a second it's drawn, which is 2 if it's left out
  waves?: (x: number, time: number) => number; // how far down the water's surface is at x, instead of small waves
  // Moves the flying seal around instead of letting it hover. "turns" is how many quarter turns it's flipped.
  seal?: (time: number) => { x: number; y: number; turns: number };
};

export const themes: Record<string, Theme> = {
  flat,
  sunset,
  beach,
  "winter cliffs": winterCliffs,
  "winter storm": winterStorm,
  "frozen sea": frozenSea,
  "night sky": nightSky,
};

// Uses flat if there's no theme with that name, such as one that was removed.
export const findTheme = (name: string) => (Object.hasOwn(themes, name) ? themes[name] : themes.flat);
