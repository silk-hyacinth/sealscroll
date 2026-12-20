// Helpers for drawing themes: a sky made of bands of color, and numbers that look random.
import type { Art } from "./index.ts";

// A number from 0 to 1 that looks random but is always the same for the same x and y.
export function noise(x: number, y = 0) {
  const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return n - Math.floor(n);
}

// Each band has a color and where it starts, from 0 at the top of the page to 1 at the water.
export function drawSky({ width, horizon, box }: Art, bands: [string, number][]) {
  bands.forEach(([color, start], i) => {
    const y = Math.round(start * horizon);
    box(0, y, width, horizon + 4 - y, color);
    if (i === 0) return;
    // speckle this color into the band above it, so the edge looks soft
    for (let x = 0; x < width; x++) {
      if (x % 2 === 1) box(x, y - 1, 1, 1, color);
      if (x % 4 === 0) box(x, y - 2, 1, 1, color);
      if (x % 8 === 2) box(x, y - 4, 1, 1, color);
    }
  });
}
