// The coldest one: icebergs, sheets of ice over the water, a weak sun with a ring around it and a shivering seal.
import { LEAP_A } from "../sprites.ts";
import type { Art, Theme } from "./index.ts";
import { drawSky, noise } from "./sky.ts";

export const frozenSea: Theme = {
  colors: () => ({
    "--paper": "#f4fafd",
    "--ink": "#1f3447",
    "--faded": "#3d566b",
    "--level0": "#ffffff8c", // see-through white, so the sky shows
    "--level1": "#62a9c9",
    "--level2": "#3784ad",
    "--level3": "#1d5f8a",
    "--level4": "#0d3a5e",
    "--ground": "68", // the icebergs are taller than the seals, so the page leaves more room
  }),
  fps: 8,
  sea: { line: "#5d9db5", body: "#5fa3bc", deep: "#4f95b2", streak: "#7db8ca", foam: "#ffffff" },
  seal: (time) => ({ x: time % 3 < 1.2 ? Math.round(time * 8) % 2 : 0, y: Math.floor(time * 2) % 2 ? 6 : 8, turns: 0 }), // brrr
  behind(art) {
    skyAndSun(art);
    farIcebergs(art);
    iceberg(art, Math.round(art.width * 0.17), 1);
    iceberg(art, Math.round(art.width * 0.56), 0.55);
  },
  inFront(art) {
    iceSheets(art);
    glitter(art);
  },
  onSeal: frostOnSeal,
};

const SNOW = "#ffffff";
type Point = [number, number];

function skyAndSun(art: Art) {
  const { width, horizon, box } = art;
  drawSky(art, [["#b3d1e6", 0], ["#c1dbec", 0.2], ["#cfe4f1", 0.42], ["#dcecf5", 0.62], ["#e9f4f9", 0.8], ["#f6fbfc", 0.92]]);

  // A small sun low in the sky. Ice in the air makes a ring around it, with a brighter spot on each side.
  const x = Math.round(width * 0.4);
  const y = horizon - 24;
  for (let i = 0; i < 130; i++) {
    const turn = (i / 130) * Math.PI * 2;
    const [ringX, ringY] = [Math.round(x + Math.cos(turn) * 19), Math.round(y + Math.sin(turn) * 19)];
    if (ringY < horizon && i % 3) box(ringX, ringY, 1, 1, "#fff3d6");
  }
  for (const side of [-19, 19]) {
    box(x + side - 1, y - 2, 3, 5, "#ffe6b8");
    box(x + side - 4, y, 9, 1, "#fff0cf");
  }
  for (let j = -5; j <= 5; j++) {
    const half = Math.round(Math.sqrt(30 - j * j));
    box(x - half, y + j, half * 2 + 1, 1, "#fff6df");
  }
}

// Pale shapes along the horizon, far away.
function farIcebergs({ width, horizon, box }: Art) {
  for (let i = 0; i < width / 34; i++) {
    const middle = Math.round((i + noise(i, 21)) * 34);
    const long = 14 + Math.round(noise(i, 22) * 18);
    const tall = 4 + Math.round(noise(i, 23) * 6);
    for (let j = 0; j < long; j++) {
      const edge = Math.min(j, long - j) * 1.4;
      const height = Math.round(Math.min(edge, tall - noise(Math.floor(j / 4), i) * 3));
      box(middle + j, horizon - height, 1, height + 3, j < long * 0.45 ? "#dcebf4" : "#c3dcea");
    }
  }
}

// The flat faces of a big iceberg, as corners and a color. 0, 0 is its middle at the water, and up is negative.
const FACES: [string, ...Point[]][] = [
  ["#b5d8e9", [-47, 4], [-44, -9], [-30, -15], [-24, 4]],
  ["#e6f4fa", [-44, -9], [-37, -20], [-28, -24], [-30, -15]],
  ["#d3eaf4", [-30, -15], [-28, -24], [-17, -38], [-12, -20], [-24, 4]],
  ["#ffffff", [-28, -24], [-21, -41], [-13, -47], [-17, -38]],
  ["#f3fafd", [-17, -38], [-13, -47], [-5, -43], [-1, -27], [-12, -20]],
  ["#8fc3db", [-5, -43], [4, -32], [9, -14], [-1, -27]],
  ["#a9d2e5", [-24, 4], [-12, -20], [-1, -27], [2, 4]],
  ["#79b4d0", [-1, -27], [9, -14], [13, 4], [2, 4]],
  ["#eaf6fb", [4, -32], [15, -29], [22, -19], [9, -14]],
  ["#9ccbe0", [9, -14], [22, -19], [27, 4], [13, 4]],
  ["#6ba9c8", [22, -19], [33, -12], [39, 4], [27, 4]],
  ["#d9edf6", [22, -19], [15, -29], [27, -22], [33, -12]],
  ["#5d9dbe", [33, -12], [43, -5], [47, 4], [39, 4]],
];

function iceberg(art: Art, middle: number, size: number) {
  const place = ([x, y]: Point): Point => [middle + x * size, art.horizon + y * size];
  for (const [color, ...corners] of FACES) fill(art, corners.map(place), color);

  // cracks, and snow blowing off the top
  for (const [from, to] of [[[-21, -33], [-18, -12]], [[-8, -36], [-5, -22]], [[16, -24], [19, -8]]] as [Point, Point][]) {
    const [[x1, y1], [x2, y2]] = [place(from), place(to)];
    for (let i = 0; i <= 12; i++) {
      art.box(Math.round(x1 + ((x2 - x1) * i) / 12 + noise(i) * 2), Math.round(y1 + ((y2 - y1) * i) / 12), 1, 1, "#8dbfd8");
    }
  }
  const [x, y] = place([-13, -47]);
  for (let i = 0; i < 12 * size; i++) {
    const out = (noise(i, 31) * 22 + art.time * 9) % 22;
    art.box(Math.round(x + out), Math.round(y - 1 + out * 0.15 + noise(i, 32) * 3), 1, 1, SNOW);
  }
}

// Fills a shape, one row at a time, between the first and last edge it crosses.
function fill({ box }: Art, corners: Point[], color: string) {
  const rows = corners.map(([, y]) => y);
  for (let y = Math.round(Math.min(...rows)); y <= Math.round(Math.max(...rows)); y++) {
    const crossings = corners.flatMap(([x1, y1], i) => {
      const [x2, y2] = corners[(i + 1) % corners.length];
      if (y < Math.min(y1, y2) || y > Math.max(y1, y2) || y1 === y2) return [];
      return [x1 + ((y - y1) / (y2 - y1)) * (x2 - x1)];
    });
    if (!crossings.length) continue;
    const left = Math.round(Math.min(...crossings));
    box(left, y, Math.round(Math.max(...crossings)) - left + 1, 1, color);
  }
}

// Big flat pieces of ice, closer ones larger, with a hole left open for the swimming seal.
function iceSheets({ width, horizon, tick, box }: Art) {
  const hole = Math.round(width * 0.15) + 8; // the middle of the swimming seal
  for (const [down, thick, long, gap, seed] of [[1, 2, 26, 5, 1], [6, 2, 42, 7, 2], [11, 3, 60, 9, 3], [17, 5, 90, 10, 4]]) {
    const drift = Math.round(Math.sin(tick / 6 + seed) * 1.5);
    for (let x = -Math.round(noise(seed) * long); x < width; ) {
      const piece = Math.round(long * (0.25 + noise(x, seed) * 1.2));
      for (let i = 0; i < piece; i++) {
        const at = x + i + drift;
        if (down < 11 && Math.abs(at - hole) < 14) continue;
        const corner = Math.min(i, piece - 1 - i) < 2 ? 1 : 0; // a bit shorter at the ends, so they aren't boxes
        const y = horizon + down + corner;
        box(at, y, 1, thick - corner, noise(Math.floor(at / 5), seed) > 0.75 ? "#e4f2f8" : SNOW);
        box(at, horizon + down + thick, 1, 1, "#b9dcea");
        if (!corner) box(at, horizon + down + thick + 1, 1, 1, "#86bdd2");
      }
      x += piece + Math.round(gap * (0.4 + noise(x, seed + 9) * 1.4));
    }
  }
}

// Tiny bits of ice floating in the air, catching the light.
function glitter({ width, horizon, time, box }: Art) {
  for (let i = 0; i < width / 6; i++) {
    const x = Math.floor(noise(i, 41) * width + time * 2) % width;
    const y = Math.floor(noise(i, 42) * horizon + time * (1 + noise(i, 43) * 2)) % horizon;
    const shine = Math.floor(time * 2 + noise(i, 44) * 12) % 12;
    if (shine === 0) {
      box(x - 1, y, 3, 1, SNOW);
      box(x, y - 1, 1, 3, SNOW);
    } else if (shine < 7) box(x, y, 1, 1, SNOW);
  }
}

// Frost along the flying seal's back, and its breath in the cold air.
function frostOnSeal({ time, box }: Art, x: number, y: number) {
  for (let i = 8; i < 30; i++) {
    const top = LEAP_A.findIndex((row) => row[i] !== ".");
    box(x + i, y + top, 1, 1, i % 3 ? "#d7ecf6" : SNOW);
    if (i % 5 === 0) box(x + i, y + top + 1, 1, 1, "#d7ecf6");
  }
  const puff = time % 3;
  if (puff < 1.5) {
    const out = Math.round(puff * 5);
    box(x + 36 + out, y + 6 - Math.round(puff), 2 + Math.round(puff), 2, "#ffffffb0");
    box(x + 37 + out, y + 5 - Math.round(puff), 1 + Math.round(puff), 1, "#ffffffb0");
  }
}
