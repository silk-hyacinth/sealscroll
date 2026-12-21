// A sunny beach, with a seal in sunglasses lying on a towel between a palm tree and an umbrella, a seal made of sand,
// and little waves washing up the sand.
import { SIT_A, SIT_B } from "../sprites.ts";
import type { Art, Theme } from "./index.ts";
import { drawSky, noise } from "./sky.ts";

const SEA = { line: "#2fb3c6", body: "#56cdd6", deep: "#3cb8c9", streak: "#a4ece9", foam: "#ffffff" };

export const beach: Theme = {
  colors: () => ({
    "--paper": "#fff8ea",
    "--ink": "#263645",
    "--faded": "#46596a",
    "--level0": "#ffffff8c", // see-through white, so the sky shows
    "--level1": "#5cc7cf",
    "--level2": "#2ea3b5",
    "--level3": "#1b7893",
    "--level4": "#104c66",
    "--ground": "68", // the palm tree is taller than the seals, so the page leaves more room
  }),
  fps: 6,
  sea: SEA,
  hideSwimmer: true,
  behind(art) {
    skyAndSun(art);
    clouds(art);
    island(art);
  },
  inFront(art) {
    const shore = sand(art);
    incomingWave(art, shore);
    sandSeal(art);
    resting(art);
    palm(art);
  },
};

const SAND = "#f6dfa8";
const SAND_SHADE = "#ecca8b";
const WET_SAND = "#dcb57a";
const SHALLOW = "#86d8cf"; // clear water over the sand
const FOAM = "#ffffff";
const WAVE_TIME = 4; // seconds between waves reaching the shore
const SUN = "#ffd84a";
const SUN_EDGE = "#ffad2e";

// Where the beach is, measured along the bottom of the page. The seals and their things sit on the flat part,
// then the sand slopes down to the water and keeps going down under it until it's too deep to see.
function beachSize(width: number) {
  const flat = Math.round(Math.max(70, Math.min(112, width * 0.3)));
  const under = Math.round(Math.max(18, Math.min(48, width * 0.14)));
  return { flat, shore: flat + 19, end: flat + 24 + under };
}

// How far above the water the sand is at x, which is negative once it's underwater.
function sandHeight(x: number, width: number) {
  const { flat, end } = beachSize(width);
  if (x < flat) return 4;
  if (x < flat + 24) return 4 - ((x - flat) / 24) * 5; // the gentle slope where the waves wash up
  const along = Math.min(1, (x - flat - 24) / (end - flat - 24));
  return -1 - along ** 1.6 * 25; // slowly at first, then dropping away
}

// Blends two "#rrggbb" colors, from all of the first (0) to all of the second (1).
function mix(a: string, b: string, amount: number) {
  const part = (hex: string, i: number) => parseInt(hex.slice(i, i + 2), 16);
  return "#" + [1, 3, 5].map((i) => Math.round(part(a, i) + (part(b, i) - part(a, i)) * amount).toString(16).padStart(2, "0")).join("");
}

function skyAndSun(art: Art) {
  const { width, horizon, tick, box } = art;
  drawSky(art, [["#5fbfee", 0], ["#7fcdf1", 0.22], ["#9fdaf3", 0.45], ["#bde6f3", 0.65], ["#d8f1f0", 0.82], ["#effae9", 0.93]]);

  // A warm sun up in the corner, so it isn't behind the writing. It's flat, with just an edge and a middle,
  // because it's too bright to see any shading. Its rays get a little longer and shorter, like it's shimmering.
  const x = Math.round(width * 0.85);
  const y = Math.round(horizon * 0.22);
  const disc = (dx: number, dy: number, radius: number, color: string) => {
    for (let j = -radius; j <= radius; j++) {
      const half = Math.round(Math.sqrt((radius + 0.4) ** 2 - j * j));
      box(x + dx - half, y + dy + j, half * 2 + 1, 1, color);
    }
  };
  for (let i = 0; i < 8; i++) {
    const turn = (i / 8) * Math.PI * 2;
    const long = (i % 2 ? 4 : 7) + (tick % 2);
    for (let r = 0; r < long; r++) {
      const thick = r < long / 2 ? 2 : 1; // thicker near the sun, thinner at the tip
      const [rx, ry] = [Math.round(x + Math.cos(turn) * (13 + r)), Math.round(y + Math.sin(turn) * (13 + r))];
      box(rx - (thick - 1), ry - (thick - 1), thick, thick, SUN_EDGE);
    }
  }
  disc(0, 0, 10, SUN_EDGE);
  disc(0, 0, 8, SUN);
}

// Fluffy clouds drifting slowly to the right.
function clouds({ width, horizon, time, box }: Art) {
  for (let i = 0; i < Math.ceil(width / 90) + 1; i++) {
    const long = 18 + Math.round(noise(i, 51) * 16);
    const x = Math.round(((i * 90 + noise(i, 52) * 50 + time * 1.5) % (width + 60)) - 40);
    const y = Math.round(horizon * (0.1 + noise(i, 53) * 0.45));
    for (const [dx, dy, w] of [[0.15, -3, 0.35], [0.45, -4, 0.3], [0.05, -1, 0.85], [0, 0, 1]]) {
      box(x + Math.round(long * dx), y + dy, Math.round(long * w), dy === 0 ? 2 : 3, "#ffffff");
    }
    box(x + 2, y + 2, long - 4, 1, "#e3f2f8");
  }
}

// A small green island far away on the horizon, with two tiny palm trees.
function island({ width, horizon, box }: Art) {
  const middle = Math.round(width * 0.68);
  if (middle - 20 < beachSize(width).end) return; // on narrow screens there's no room past the beach
  for (let i = -16; i <= 16; i++) {
    const tall = Math.round(Math.cos((i / 16) * (Math.PI / 2)) * 5 + noise(i, 61));
    box(middle + i, horizon - tall, 1, tall + 1, i < -4 ? "#7cc69b" : "#64b18a");
  }
  for (const [dx, tall] of [[-5, 8], [3, 10]]) {
    box(middle + dx, horizon - 4 - tall, 1, tall, "#4f8f6f");
    box(middle + dx - 2, horizon - 5 - tall, 5, 1, "#4f8f6f");
    box(middle + dx - 3, horizon - 4 - tall, 2, 1, "#4f8f6f");
    box(middle + dx + 2, horizon - 4 - tall, 2, 1, "#4f8f6f");
  }
}

// The sand, the darker wet part, and the water washing up it and back. Returns where the dry sand meets the water.
function sand({ width, horizon, time, box }: Art) {
  const { end, flat, shore } = beachSize(width);
  const bottom = horizon + 22;

  for (let x = 0; x < end; x++) {
    const top = Math.round(horizon - sandHeight(x, width));
    if (top >= horizon + 2) {
      // Underwater, the water is clearest where it's shallow and turns back into the sea as it gets deeper,
      // and the sand fades into it. Halfway between two shades, every other pixel takes the next one, so it looks soft.
      const deep = Math.min(1, (top - horizon - 2) / 20);
      const shade = (amount: number, y: number) => Math.floor(amount * 4 + ((x + y) % 2) * 0.5) / 4;
      for (let y = horizon + 1; y < Math.min(top, bottom); y++) {
        box(x, y, 1, 1, mix(SHALLOW, y >= horizon + 13 ? SEA.deep : SEA.body, shade(deep, y)));
      }
      for (let y = top; y < bottom; y++) {
        const sea = y >= horizon + 13 ? SEA.deep : SEA.body;
        box(x, y, 1, 1, mix(y === top ? WET_SAND : SAND_SHADE, sea, Math.min(0.9, shade(deep * 0.9, y))));
      }
      continue;
    }
    box(x, top, 1, bottom - top, SAND);
    box(x, top + 2, 1, bottom - top, SAND_SHADE);
    if (noise(x, 71) > 0.7) box(x, top + 3 + Math.floor(noise(x, 72) * 6), 1, 1, "#e0b97c"); // little pebbles and shells
    if (x > shore - 20) box(x, top, 1, 2, WET_SAND); // the waves keep this part damp
  }

  // A wave rushes up the slope quickly, then slides back down slowly, leaving foam at its edge.
  const part = (time % WAVE_TIME) / WAVE_TIME;
  const reach = part < 0.4 ? 0 : part < 0.55 ? (part - 0.4) / 0.15 : 1 - (part - 0.55) / 0.45;
  const front = Math.round(shore - reach * 18);
  for (let x = front; x <= shore + 2; x++) {
    const top = Math.round(horizon - sandHeight(x, width));
    box(x, top, 1, 1, x === front ? FOAM : "#a6e6e0");
    if (x === front || (x - front) % 4 === 1) box(x, top - 1, 1, 1, FOAM);
  }
  return shore;
}

// Before each wave reaches the sand, a little foamy bump rolls in toward the shore.
function incomingWave({ horizon, time, box }: Art, shore: number) {
  const part = (time % WAVE_TIME) / WAVE_TIME;
  if (part > 0.45) return;
  const x = Math.round(shore + 3 + (1 - part / 0.45) * 46);
  box(x - 3, horizon - 1, 9, 1, SEA.body);
  box(x - 1, horizon - 2, 5, 1, SEA.body);
  box(x - 1, horizon - 2, 3, 1, FOAM);
  box(x - 3, horizon - 1, 2, 1, FOAM);
  box(x + 4, horizon, 3, 1, FOAM);
}

// A little seal someone built out of sand, with a bucket and a spade beside it. Each letter is a shade of sand.
const SAND_SEAL = [
  "...........kkkk...",
  "..........kghggk..",
  "..........kggegk..",
  "kk.......kggggggn.",
  "kgk...kkkggggggk..",
  ".kgkkkgghggggggk..",
  "..kgggggggggggk...",
  "..kkggggggggggk...",
  "....kkkkkkkkkk....",
];
const SAND_COLORS: Record<string, string> = { k: "#cf9f62", g: "#efd09a", h: "#f8e4b8", e: "#7a5238", n: "#7a5238" };

function sandSeal({ width, horizon, box }: Art) {
  if (beachSize(width).flat < 96) return; // only where there's room past the umbrella
  const ground = horizon - 4;
  const x = 72;
  const y = ground - SAND_SEAL.length + 1;
  box(x + 1, ground + 1, 17, 1, SAND_SHADE); // its shadow
  SAND_SEAL.forEach((row, j) => [...row].forEach((c, i) => SAND_COLORS[c] && box(x + i, y + j, 1, 1, SAND_COLORS[c])));
  // the bucket, and the spade stuck in the sand
  box(x + 19, ground - 4, 5, 1, "#ff9a8f");
  box(x + 19, ground - 3, 5, 3, "#ff6f61");
  box(x + 20, ground, 3, 1, "#e85a4f");
  box(x + 19, ground - 6, 1, 2, "#7a5b45");
  box(x + 23, ground - 6, 1, 2, "#7a5b45");
  box(x + 20, ground - 7, 3, 1, "#7a5b45");
  box(x + 26, ground - 8, 1, 6, "#4fa3d9");
  box(x + 25, ground - 2, 3, 3, "#3a8cc4");
}

// The seal on its towel, in the shade of a striped umbrella.
function resting(art: Art) {
  const { horizon, tick, box, sprite } = art;
  const ground = horizon - 4;
  const seal = 22;
  const pole = 63;

  // the umbrella's shadow, then the towel
  for (let x = seal - 4; x < pole + 6; x++) box(x, ground, 1, 1, x < seal + 2 || x > pole ? SAND_SHADE : "#e2bd80");
  for (let x = seal - 2; x < seal + 32; x++) box(x, ground - 1, 1, 2, Math.floor(x / 3) % 2 ? "#ff8a7a" : "#fff3e4");

  sprite(tick % 2 ? SIT_B : SIT_A, seal, ground - SIT_A.length);
  // sunglasses: one lens in front of the eye and the strap around its head
  const eye = ground - SIT_A.length + 3;
  box(seal + 20, eye, 4, 2, "#1d2230");
  box(seal + 17, eye, 3, 1, "#1d2230");
  box(seal + 20, eye, 1, 1, "#8fd8ff");

  // the umbrella, leaning over the seal
  for (let i = 0; i < 26; i++) box(pole - Math.round(i * 0.25), ground - i, 1, 1, "#7a5b45");
  const [x, y] = [pole - 7, ground - 26];
  for (let j = 0; j <= 8; j++) {
    const half = Math.round(Math.sqrt(1 - ((8 - j) / 8) ** 2) * 15);
    for (let i = -half; i <= half; i++) box(x + i, y + j, 1, 1, Math.floor(((i + 15) / 30) * 5) % 2 ? "#fff6ec" : "#ff6f61");
  }
  for (let i = -15; i <= 15; i++) if ((i + 15) % 6 < 3) box(x + i, y + 9, 1, 1, Math.floor((i + 15) / 6) % 2 ? "#fff6ec" : "#e85a4f"); // scalloped edge
  box(x - 1, y - 1, 3, 1, "#7a5b45");
}

// A palm tree leaning toward the seal, with fronds that sway a little in the breeze.
function palm({ horizon, time, box }: Art) {
  const ground = horizon - 4;
  const tall = 40;
  const base = 6;
  let top: [number, number] = [base, ground];
  for (let i = 0; i < tall; i++) {
    const x = base + Math.round((i / tall) ** 2 * 11);
    const y = ground - i;
    box(x - 1, y, 3, 1, i % 4 === 0 ? "#8a5c33" : "#a8763f");
    box(x + 1, y, 1, 1, i % 4 === 0 ? "#a8763f" : "#c8945a");
    top = [x, y];
  }
  const [tx, ty] = top;
  const sway = Math.sin(time * 1.3);

  // coconuts, then each frond: which way it points, how long it is, and how much it droops
  for (const [dx, dy] of [[-1, 2], [1, 3], [2, 1]]) box(tx + dx - 1, ty + dy, 2, 2, "#6b4423");
  const fronds = [[-2.9, 15, 0.5], [-2.3, 17, 0.45], [-1.5, 10, 0.2], [-0.9, 17, 0.45], [-0.25, 16, 0.55], [0.3, 13, 0.6], [3.4, 12, 0.6]];
  for (const [angle, long, droop] of fronds) {
    for (let i = 0; i < long; i++) {
      const along = i / long;
      const x = Math.round(tx + Math.cos(angle) * i + sway * along * 1.5);
      const y = Math.round(ty + Math.sin(angle) * i + droop * i * along * 1.4);
      box(x, y, 1, 2, i % 3 === 0 ? "#2f7d3e" : "#3f9a4c");
      if (i > 2 && i % 2 === 0) box(x, y + 2, 1, 1 + Math.round(along * 2), "#2f7d3e"); // the leaflets hanging off it
      if (i < long * 0.5) box(x, y - 1, 1, 1, "#5cb85c");
    }
  }
}
