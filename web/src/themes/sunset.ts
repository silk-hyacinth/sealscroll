// A pink sky with a big sun sinking into the water.
import type { Art, Theme } from "./index.ts";
import { drawSky } from "./sky.ts";

export const sunset: Theme = {
  colors: () => ({
    "--paper": "#f9e6e4",
    "--faded": "#5a4a5e",
    "--level0": "#ffffff66", // see-through white, so the sky shows
    "--level1": "#b85f86",
    "--level2": "#8e4376",
    "--level3": "#653260",
    "--level4": "#3c1e43",
  }),
  behind: skyAndSun,
  inFront: reflection,
};

function skyAndSun(art: Art) {
  drawSky(art, [["#e7b6cf", 0], ["#f3bcc6", 0.3], ["#f8cbb9", 0.55], ["#fbd9b0", 0.75], ["#fde6bd", 0.9]]);

  const middle = Math.round(art.width / 2);
  for (const [radius, color] of [[30, "#ff9f82"], [24, "#ffb98e"]] as const) {
    for (let y = 0; y <= radius; y++) {
      const half = Math.round(Math.sqrt((radius + 0.5) ** 2 - y ** 2) - 0.5);
      art.box(middle - half, art.horizon - y, half * 2 + 1, 1, color);
    }
  }
}

// Short warm lines on the water that shimmer.
function reflection({ width, horizon, tick, box }: Art) {
  const lines = [[3, 30], [6, 22], [9, 15], [12, 9], [15, 4]]; // how far down, and half its length
  lines.forEach(([down, half], i) => {
    const shift = (i + tick) % 2 ? 1 : -1;
    box(Math.round(width / 2) - half + shift, horizon + down, half * 2, 1, "#ffe2b0");
  });
}
