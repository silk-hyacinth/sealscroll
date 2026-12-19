// Snowy cliffs beside cold water at dusk, with a seal resting at the bottom.
import { LEAP_A, SIT_A, SIT_B } from "../sprites.ts";
import type { Art, Theme } from "./index.ts";
import { drawSky } from "./sky.ts";

export const winterCliffs: Theme = {
  colors: () => ({
    "--paper": "#f3f0f7",
    "--ink": "#2b3044",
    "--faded": "#42475f",
    "--level0": "#ffffff73", // see-through white, so the sky shows
    "--level1": "#4a8296",
    "--level2": "#336377",
    "--level3": "#214558",
    "--level4": "#122838",
    "--ground": "68", // the cliffs are taller than the seals, so the page leaves more room
  }),
  sea: { line: "#4d8794", body: "#7fb0b8", deep: "#5b919c", streak: "#a9ced1", foam: "#ffffff" },
  behind(art) {
    skyAndClouds(art);
    cliffs(art);
  },
  inFront(art) {
    iceAndLight(art);
    snowfall(art);
  },
  onSeal: snowOnSeal,
  hideSwimmer: true,
};

const SNOW = "#f7f6fc";
const SNOW_SHADE = "#cdd0ea";
const GRANITE = ["#c3c2cc", "#a6a8b5", "#8a8d9d", "#6e7285", "#555a6e", "#3f4458"]; // from light to dark

// A number from 0 to 1 that looks random but is always the same for the same x and y.
function noise(x: number, y = 0) {
  const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return n - Math.floor(n);
}

function skyAndClouds(art: Art) {
  const { width, horizon, box } = art;
  drawSky(art, [["#a7b1d6", 0], ["#b7b2d5", 0.25], ["#cdb9d3", 0.45], ["#e6c5c9", 0.62], ["#f6d6ae", 0.78], ["#fce4a4", 0.91]]);

  // Each cloud is a few flat strips: where it is across and down the sky, how long, and its color.
  const clouds: [number, number, number, string][] = [
    [0.3, 0.16, 46, "#98a0c8"], [0.66, 0.1, 60, "#b9b4d8"], [0.9, 0.33, 44, "#c3a9c9"],
    [0.48, 0.56, 34, "#d9aebd"], [0.74, 0.7, 30, "#eab9a8"], [0.56, 0.84, 24, "#f0bf95"], [0.93, 0.86, 26, "#f0bf95"],
  ];
  for (const [across, down, long, color] of clouds) {
    const x = Math.round(across * width - long / 2);
    const y = Math.round(down * horizon);
    box(x + Math.round(long * 0.3), y - 1, Math.round(long * 0.4), 1, color);
    box(x, y, long, 1, color);
    box(x + Math.round(long * 0.15), y + 1, Math.round(long * 0.7), 1, color);
  }
}

function cliffs(art: Art) {
  const { width, horizon, tick, box, sprite } = art;
  const end = Math.round(Math.max(62, Math.min(125, width * 0.36)));
  const shore = end - 36; // the low ledge the seal rests on starts here

  // The outline of the cliff, as points to join up: how far along it is, from 0 to 1, and how tall.
  const outline = [[0, 38], [0.17, 36], [0.21, 31], [0.4, 32], [0.45, 35], [0.6, 34], [0.65, 27], [0.78, 25], [0.83, 16], [0.97, 14], [1, 9]];
  const heights = Array.from({ length: end + 3 }, (_, x) => {
    if (x >= shore) return x < end - 4 ? 6 : 10 - (x - end + 8); // the ledge, sloping into the water at its end
    const next = outline.findIndex(([along]) => along > x / shore);
    const [[fromX, fromY], [toX, toY]] = [outline[next - 1], outline[next]];
    const smooth = fromY + ((x / shore - fromX) / (toX - fromX)) * (toY - fromY);
    return Math.round(smooth + noise(Math.floor(x / 3)) * 2);
  });

  // trees go first, so the snow covers the bottom of their trunks
  for (const [part, tall] of [[0.05, 10], [0.13, 13], [0.27, 15], [0.36, 11], [0.49, 12], [0.57, 9], [0.72, 12], [0.9, 8]]) {
    const x = Math.round(part * shore);
    tree(art, x, horizon - heights[x] + 1, tall);
  }

  for (let x = 0; x < end; x++) {
    const top = horizon - heights[x];
    const steep = heights[x] - heights[x + 2] > 3; // snow slides off here, and the sunset lights it up

    for (let y = top; y < horizon + 3; y++) {
      const here = rockFace(x, y);
      const fromTop = (y - top) / 40;
      let shade = 0.6 + here.tone * 2.2 + fromTop * 2 - here.side * 1.6 - (steep ? 1.2 : 0);
      if (here.edge < 0.07) shade += 1.8; // cracks between the faces
      shade += noise(x, y) * 0.5; // a bit of grain
      let color = GRANITE[Math.max(0, Math.min(GRANITE.length - 1, Math.round(shade)))];

      // snow caught on the flatter edges, where one face starts below another
      const above = rockFace(x, y - 1);
      const flat = rockFace(x - 1, y - 1).id === above.id && rockFace(x + 1, y).id === here.id;
      if (above.id !== here.id && flat && here.tone > 0.5 && here.side < 0.25 && y > top + 4) color = SNOW;
      box(x, y, 1, 1, color);
    }

    // a thick layer of snow on top, uneven along the bottom
    const deep = steep ? 1 : (x >= shore ? 2 : 3) + Math.round(noise(Math.floor(x / 3), 5) * 2);
    box(x, top - 1, 1, deep, SNOW);
    box(x, top - 1 + deep, 1, 1, SNOW_SHADE);
  }

  sprite(tick % 2 ? SIT_B : SIT_A, shore + 4, horizon - 18);
}

// Splits the rock into tall, slanted, uneven faces, and says which one a pixel is on.
// "side" goes from -0.5 on a face's left to 0.5 on its right, where the light comes from.
function rockFace(x: number, y: number) {
  const across = (x + y * 0.3) / 8;
  const down = y / 15;
  let best = { id: 0, tone: 0, side: 0, distance: 99 };
  let second = 99;

  for (let i = Math.floor(across) - 1; i <= across + 1; i++) {
    for (let j = Math.floor(down) - 1; j <= down + 1; j++) {
      const dx = across - i - noise(i, j);
      const dy = down - j - noise(j, i + 40);
      const distance = Math.hypot(dx, dy);
      if (distance < best.distance) {
        second = best.distance;
        best = { id: i * 1000 + j, tone: noise(i + 7, j + 3), side: dx, distance };
      } else second = Math.min(second, distance);
    }
  }
  return { ...best, edge: second - best.distance };
}

function tree({ box }: Art, x: number, ground: number, tall: number) {
  box(x, ground - 2, 1, 4, "#3a2c30");
  for (let i = 0; i < tall; i++) {
    const half = Math.floor(i / 4) + (i % 4 > 1 ? 1 : 0); // wider every four rows, like branches
    const y = ground - 2 - tall + i;
    box(x - half, y, half * 2 + 1, 1, i % 4 === 3 ? "#253f40" : "#355955");
    if (i % 4 === 2) {
      box(x - half, y, Math.max(1, half), 1, SNOW);
      box(x + half, y, 1, 1, SNOW_SHADE);
    }
  }
  box(x, ground - 3 - tall, 1, 2, SNOW);
}

// Pieces of ice floating on the right, and the sunset shining on the water.
function iceAndLight({ width, horizon, tick, box }: Art) {
  for (let i = 0; i < width / 9; i++) {
    const x = Math.round(width * (0.5 + noise(i, 1) * 0.5));
    const down = 3 + Math.floor(noise(i, 2) * 12);
    box(x + ((i + tick) % 2), horizon + down, 3 + Math.floor(noise(i, 3) * 6), 1, "#f7dca6");
  }
  for (const [across, down, long] of [[0.47, 7, 15], [0.61, 13, 22], [0.76, 6, 12], [0.93, 11, 18]]) {
    const x = Math.round(across * width) + (tick % 4 < 2 ? 0 : 1);
    const y = horizon + down;
    box(x + 2, y - 1, long - 5, 1, SNOW);
    box(x, y, long, 1, SNOW);
    box(x, y + 1, long, 1, SNOW_SHADE);
    box(x + 2, y + 2, long - 4, 1, "#9cb9cf");
  }
}

function snowfall({ width, horizon, tick, box }: Art) {
  for (let i = 0; i < width / 4; i++) {
    const speed = 1 + Math.floor(noise(i, 4) * 3);
    const y = Math.floor(noise(i, 6) * horizon + tick * speed) % horizon;
    const x = Math.floor(noise(i, 7) * width + Math.sin((tick + i) / 3) * 2);
    box(x, y, 1, 1, "#ffffff");
    if (speed === 3) box(x + 1, y, 1, 1, "#ffffff"); // closer flakes look bigger and fall faster
  }
}

// Snow along the flying seal's back and head.
function snowOnSeal({ box }: Art, x: number, y: number) {
  for (let i = 9; i < 29; i++) {
    const top = LEAP_A.findIndex((row) => row[i] !== ".");
    box(x + i, y + top - 1, 1, 2, SNOW);
    if (i > 13 && i < 26 && i % 5 !== 0) box(x + i, y + top - 2, 1, 1, SNOW);
    if (i % 4 === 1) box(x + i, y + top + 1, 1, 1, SNOW_SHADE);
  }
}
