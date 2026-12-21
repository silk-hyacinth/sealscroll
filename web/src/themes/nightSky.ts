// A clear night over calm water: the milky way, a full moon shining a path across the sea, and a seal out in a rowboat.
import { HEAD_A, HEAD_B } from "../sprites.ts";
import type { Art, Theme } from "./index.ts";
import { drawSky, noise } from "./sky.ts";

export const nightSky: Theme = {
  colors: () => ({
    "--paper": "#18213a",
    "--ink": "#eef1fb",
    "--faded": "#c3cbe3",
    "--level0": "#ffffff1f", // see-through white, so the sky shows
    "--level1": "#4a5f92",
    "--level2": "#7189c0",
    "--level3": "#a9bde6",
    "--level4": "#f1f5ff",
    "--feathers": "#8a93a6", // so the birds show up on the dark sky
    "--on-water": "#e6ecfa",
  }),
  fps: 6,
  hideSwimmer: true, // it's in the rowboat instead
  sea: { line: "#5d74a8", body: "#1d2b4d", deep: "#16213c", streak: "#2d4373", foam: "#cdd8f3" },
  behind(art) {
    drawSky(art, [["#060a18", 0], ["#0a1126", 0.2], ["#0f1833", 0.42], ["#152042", 0.62], ["#1c2950", 0.8], ["#25345e", 0.92]]);
    milkyWay(art);
    stars(art);
    shootingStar(art);
    moon(art);
  },
  inFront(art) {
    moonlight(art);
    rowboat(art);
  },
};

const MOON = "#f4f1dc";
const moonX = (width: number) => (width < 160 ? width - 13 : Math.round(width * 0.68)); // on phones, off to the side of your name and animal

// A soft band of light across the sky, thick with tiny stars, with darker dust along the middle.
function milkyWay({ width, horizon, box }: Art) {
  const half = Math.max(14, horizon * 0.16);
  const middle = (x: number) => horizon * 0.95 - (x / width) * horizon * 0.85; // low on the left, high on the right
  for (let x = 0; x < width; x++) {
    const y = middle(x) + (noise(Math.floor(x / 9), 81) - 0.5) * 6;
    const wide = half * (0.7 + noise(Math.floor(x / 14), 82) * 0.5);
    box(x, Math.round(y - wide), 1, Math.round(wide * 2), "#ffffff07");
    box(x, Math.round(y - wide * 0.6), 1, Math.round(wide * 1.2), "#c8d2ff0c");
    box(x, Math.round(y - wide * 0.3), 1, Math.round(wide * 0.6), "#e8d9ff0e");
    const dust = y + (noise(Math.floor(x / 6), 83) - 0.3) * wide * 0.5;
    box(x, Math.round(dust), 1, 1 + Math.round(noise(Math.floor(x / 4), 84) * 3), "#060a1866");
  }
  for (let i = 0; i < width * 1.6; i++) {
    const x = Math.floor(noise(i, 85) * width);
    const spread = (noise(i, 86) + noise(i, 87) - 1) * half * 1.4; // bunched up near the middle
    box(x, Math.round(middle(x) + spread), 1, 1, noise(i, 88) > 0.85 ? "#ffffffb0" : "#c9d3f566");
  }
}

// Stars everywhere else, some of them twinkling.
function stars({ width, horizon, time, box }: Art) {
  for (let i = 0; i < (width * horizon) / 110; i++) {
    const x = Math.floor(noise(i, 91) * width);
    const y = Math.floor(noise(i, 92) ** 1.3 * (horizon - 6)); // fewer near the horizon
    const bright = noise(i, 93);
    const twinkles = noise(i, 99) < 0.5; // only half of them, so it's calm
    const twinkle = twinkles ? Math.floor(time * 2 + noise(i, 94) * 20) % 20 : 10;
    if (bright > 0.988 && twinkle !== 0) {
      box(x - 1, y, 3, 1, "#ffffffa0");
      box(x, y - 1, 1, 3, "#ffffffa0");
      box(x, y, 1, 1, "#ffffff");
    } else if (twinkle > 1) box(x, y, 1, 1, bright > 0.6 ? "#ffffff" : bright > 0.3 ? "#c9d3f5" : "#7f8bb8");
  }
}

// Every so often, a star streaks across the sky.
function shootingStar({ width, horizon, time, box }: Art) {
  const which = Math.floor(time / 13);
  const since = time - which * 13;
  if (since > 0.75) return;
  const startX = width * (0.15 + noise(which, 95) * 0.4);
  const startY = horizon * (0.08 + noise(which, 96) * 0.25);
  const along = since / 0.75;
  for (let i = 0; i < 12; i++) {
    const back = along * 60 - i;
    if (back < 0) continue;
    box(Math.round(startX + back), Math.round(startY + back * 0.4), 1, 1, i < 2 ? "#ffffff" : i < 6 ? "#ffffffa0" : "#ffffff50");
  }
}

// A full moon with a soft glow and a few gray patches.
function moon({ width, horizon, box }: Art) {
  const x = moonX(width);
  const y = Math.round(Math.min(horizon * 0.25, 24)); // high up, above the writing under your name
  for (const [radius, color] of [[22, "#ffffff06"], [17, "#ffffff08"], [13, "#fffbe60f"]] as const) {
    for (let j = -radius; j <= radius; j++) {
      const half = Math.round(Math.sqrt(radius * radius - j * j));
      box(x - half, y + j, half * 2 + 1, 1, color);
    }
  }
  for (let j = -9; j <= 9; j++) {
    const half = Math.round(Math.sqrt(81 - j * j));
    box(x - half, y + j, half * 2 + 1, 1, MOON);
  }
  for (const [dx, dy, w, h] of [[-4, -4, 3, 2], [1, -6, 2, 2], [2, 0, 4, 3], [-5, 3, 3, 2], [-1, 5, 2, 1], [5, -3, 1, 2]]) {
    box(x + dx, y + dy, w, h, "#ddd8bd");
  }
  for (let j = -7; j <= 7; j++) box(x + Math.round(Math.sqrt(81 - j * j)) - 1, y + j, 1, 1, "#e4dfc4"); // a bit of shade on one side
}

// A little wooden rowboat where the swimming seal usually is, with the seal sitting in it and rowing slowly.
const BOAT = [
  "rr............................rr",
  ".rrrrrrrrrrrrrrrrrrrrrrrrrrrrrr.",
  ".bbbbbbbbbbbbbbbbbbbbbbbbbbbbbb.",
  "..pppppppppppppppppppppppppppp..",
  "...bbbbbbbbbbbbbbbbbbbbbbbbbb...",
  ".....dddddddddddddddddddddd.....",
];
const BOAT_COLORS: Record<string, string> = { r: "#b9976d", b: "#5e3f2c", p: "#7a543a", d: "#3f2a1e" };

function rowboat({ width, horizon, time, tick, box, sprite }: Art) {
  const x = Math.round(width * 0.15) - 8;
  const y = horizon - 4 + Math.round(Math.sin(time * 1.2) * 0.8); // the top of the boat, rocking a little
  sprite(tick % 2 ? HEAD_B : HEAD_A, x + 8, y - 8); // the boat hides the rest of it

  // an oar on each side, sweeping back and forth and dipping into the water
  const stroke = Math.sin(time * 1.6);
  for (const side of [-1, 1]) {
    const [fromX, fromY] = [x + (side < 0 ? 4 : 27), y + 1];
    const [toX, toY] = [fromX + side * Math.round(9 + stroke * 2), horizon + 2 + Math.round(Math.max(0, stroke))];
    for (let i = 0; i <= 10; i++) box(Math.round(fromX + ((toX - fromX) * i) / 10), Math.round(fromY + ((toY - fromY) * i) / 10), 1, 1, "#8a6a4a");
    box(toX - 1, toY, 3, 1, "#6b4e36");
    if (stroke > 0) box(toX - 3 * side, horizon + 1, 3, 1, "#cdd8f3"); // a ripple where it's in the water
  }
  BOAT.forEach((row, j) => [...row].forEach((c, i) => BOAT_COLORS[c] && box(x + i, y + j, 1, 1, BOAT_COLORS[c])));
  box(x + 2, y + 1, 28, 1, "#d8c39b55"); // moonlight along its edge
  box(x - 1, horizon + 1, 2, 1, "#cdd8f3");
  box(x + 31, horizon + 1, 2, 1, "#cdd8f3");
  // a small lantern on the back of the boat
  box(x + 30, y - 4, 1, 4, "#3f2a1e");
  box(x + 29, y - 7, 3, 3, Math.floor(time * 2) % 7 ? "#ffd27a" : "#ffbf5a");
  box(x + 28, y - 8, 5, 5, "#ffd27a1f");
}

// The moon's reflection: a path of short lines on the water, wider closer to you. Each one stays in about the same
// place and sways a pixel or so, and now and then a few of them blink.
function moonlight({ width, horizon, time, box }: Art) {
  const x = moonX(width);
  const frame = Math.floor(time * 2);
  box(x - 4, horizon, 9, 1, "#b9c4e4"); // brightest right under the moon, where the water meets the sky
  for (let down = 1; down < 22; down++) {
    const wide = 3 + down * 1.2;
    for (let i = 0; i < 4 + down / 4; i++) {
      const seed = down * 7 + i;
      if (noise(seed, 99) < 0.3 || noise(seed, frame % 6) < 0.12) continue;
      const long = 1 + Math.floor(noise(seed, 97) * (2 + down / 4));
      const across = Math.round(x + (noise(seed, 96) - 0.5) * wide * 2 + Math.sin(time * 1.4 + seed) * 1.2);
      box(across, horizon + down, long, 1, noise(seed, 98) > 0.5 ? MOON : "#b9c4e4");
    }
  }
}
