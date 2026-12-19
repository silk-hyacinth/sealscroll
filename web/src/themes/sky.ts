// Draws a sky made of bands of color, for any theme that wants one.
import type { Art } from "./index.ts";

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
