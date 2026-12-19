// One plain background color, which people pick themselves.
import type { Theme } from "./index.ts";

export const flat: Theme = { colors: flatColors };

// The squares to choose from in settings. The first one is the default.
export const FLAT_COLORS = ["#e8f0f1", "#f6f1e4", "#f8e3e8", "#eae4f6", "#dff0e4", "#fbe3d0", "#e4e4e6", "#26303f"];

// Any color can be picked, so the text and squares have to adjust to stay readable on it.
function flatColors(paper: string): Record<string, string> {
  const inks = ["#3d4250", "#08090c", "#ffffff"];
  const ink = inks.find((c) => contrast(c, paper) >= 4.5) ?? "#08090c";
  const mix = (percent: number) => `color-mix(in oklab, ${ink} ${percent}%, ${paper})`;

  const colors: Record<string, string> = {
    "--paper": paper,
    "--ink": ink,
    "--faded": mix(80),
    "--level0": mix(10),
  };
  // The usual blue squares only show up on light colors. Anything else gets squares made from the text color.
  if (contrast("#6ab2ce", paper) < 1.8 || ink !== inks[0]) {
    [35, 52, 72, 95].forEach((percent, i) => (colors[`--level${i + 1}`] = mix(percent)));
  }
  if (contrast("#2f3440", paper) < 2) colors["--feathers"] = "#8a93a6"; // so the birds show up on dark colors
  return colors;
}

// How easy two colors are to tell apart, from 1 (the same) to 21 (black and white).
function contrast(a: string, b: string) {
  const [dark, light] = [brightness(a), brightness(b)].sort((x, y) => x - y);
  return (light + 0.05) / (dark + 0.05);
}

function brightness(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
