// sealscroll popup: a small pixel-art scene with two frames.
// Everything is drawn at 100x74 "real" pixels and scaled up 3x by CSS.

import { formatScroll, formatTime } from "./format.js";
import { THEME } from "./theme.js";

const W = 100;
const H = 74;
const ctx = document.getElementById("scene").getContext("2d");

const WINTER = THEME === "winter cliffs";
const STORM = THEME === "winter storm";
const FROZEN = THEME === "frozen sea";
const BEACH = THEME === "beach";
const NIGHT = THEME === "night sky";

// set by the theme
const styles = getComputedStyle(document.documentElement);
const PAPER = styles.getPropertyValue("--paper").trim();
const INK = styles.getPropertyValue("--ink").trim();
const UNDERWATER = getComputedStyle(document.querySelector("nav")).color; // the same as the links
const SEAS = {
  "winter cliffs": { line: "#4d8794", body: "#7fb0b8", deep: "#5b919c", streak: "#a9ced1", foam: "#ffffff" },
  "winter storm": { line: "#9cc3cf", body: "#44697c", deep: "#34546a", streak: "#5f8798", foam: "#f2f8fa" },
  "frozen sea": { line: "#5d9db5", body: "#79b4c9", deep: "#62a3bc", streak: "#a5d2e0", foam: "#ffffff" },
  beach: { line: "#2fb3c6", body: "#56cdd6", deep: "#3cb8c9", streak: "#a4ece9", foam: "#ffffff" },
  "night sky": { line: "#5d74a8", body: "#1d2b4d", deep: "#16213c", streak: "#2d4373", foam: "#cdd8f3" },
};
const SEA = SEAS[THEME] ?? { line: "#4fa6c8", body: "#86cfe3", deep: "#74c2da", streak: "#b3e4ef", foam: "#ffffff" };
const SPARK = "#e9a94f";

// Sprite colors, one letter each. "." is see-through.
const C = {
  k: "#2f3440", // outline
  g: "#8f98a6", // fur
  h: "#b7bfcb", // fur highlight
  l: "#d8dde4", // belly
  w: "#ffffff", // eye shine
  p: "#f0a3b1", // blush
  n: "#5a4148", // nose
};

// Leaping seal, facing right, front flipper reaching down to hold its phone.
const LEAP_A = [
  ".....................kkkkkk.......",
  ".................kkkkhhhggggkk....",
  "..............kkkghhhhggggggggk...",
  "............kkgghhgggggggggggggk..",
  "..........kkggggggggggggggkkggggk.",
  "........kkggggggggggggggggwkggggk.",
  "......kkggggggggggggggggggkkgggggk",
  "kk.kkkggggggggggggggggggggppgggggn",
  "kgkkgggggggggggggggggllllllllggkk.",
  "kggkggggggggggllllllllllllllkk....",
  "kgk.kkgggggllllllllllllllgggkk....",
  "kk.....kkkkllllllllllkkkkggggg....",
  "...........kkkkkkkkkkkkkkkgggg....",
  "..........................kgggggk.",
  "...........................kkkkk..",
];
// Frame B flicks the tail up.
const TAIL_B = { 6: "kk..", 7: "kgkk", 8: "kggk", 9: "kgkk", 10: "kk..", 11: "...." };
const LEAP_B = LEAP_A.map((row, i) => (TAIL_B[i] ? TAIL_B[i] + row.slice(4) : row));

// Seal head poking out of the water. Frame B blinks.
const HEAD_A = [
  "....kkkkkkkk....",
  "..kkhhhgggggkk..",
  ".khhggggggggggk.",
  "khgggggggggggggk",
  "kgggwkggggwkgggk",
  "kgggkkggggkkgggk",
  "kgppgggnngggppgk",
  "kgglllkllklllggk",
  "kggglllkklllgggk",
  "kggggggggggggggk",
  "kggggggggggggggk",
  "kggggggggggggggk",
];
const HEAD_B = HEAD_A.map((row, i) => (i === 4 ? "kggggggggggggggk" : row));

// Seal resting on land with its head up, facing right. Frame B blinks and lifts its tail.
const SIT_A = [
  "..................kkkkkk....",
  ".................khhhgggkk..",
  "................khhggggggk..",
  "................khgggwkggk..",
  "kkk.............kggggkkgggk.",
  "kggk...........kgggggppggnk.",
  ".kggk....kkkkkkkggggglllggk.",
  "..kggkkkkhhhhhggggggllllkk..",
  "...kgggghhgggggggggglllk....",
  "...kggggggggggggggglllllk...",
  "...kkgggggggggggggglllllk...",
  "....kkggggggggglllllllllk...",
  "......kkkklllllllllkkggggk..",
  "..........kkkkkkkkk..kkkkk..",
];
const SIT_TAIL_B = { 3: "kkk..", 4: "kggk.", 5: "kggk.", 6: ".kggk" };
const SIT_B = SIT_A.map((row, i) => (SIT_TAIL_B[i] ? SIT_TAIL_B[i] + row.slice(5) : row).replace("wk", i === 3 ? "gg" : "wk"));

// Tiny lowercase pixel font, with just the letters and numbers we need.
const FONT = {
  s: [".##", "#..", ".#.", "..#", "##."],
  e: [".#.", "#.#", "###", "#..", ".##"],
  a: ["##.", "..#", ".##", "#.#", ".##"],
  l: ["#.", "#.", "#.", "#.", ".#"],
  c: [".##", "#..", "#..", "#..", ".##"],
  r: ["#.#", "##.", "#..", "#..", "#.."],
  o: [".#.", "#.#", "#.#", "#.#", ".#."],
  t: [".#.", "###", ".#.", ".#.", ".##"],
  d: ["..#", "..#", ".##", "#.#", ".##"],
  y: ["#.#", "#.#", ".##", "..#", "##."],
  h: ["#..", "#..", "##.", "#.#", "#.#"],
  m: ["##.#.", "#.#.#", "#.#.#", "#.#.#", "#.#.#"],
  k: ["#..", "#.#", "##.", "##.", "#.#"],
  0: ["###", "#.#", "#.#", "#.#", "###"],
  1: [".#.", "##.", ".#.", ".#.", "###"],
  2: ["##.", "..#", ".#.", "#..", "###"],
  3: ["##.", "..#", ".#.", "..#", "##."],
  4: ["#.#", "#.#", "###", "..#", "..#"],
  5: ["###", "#..", "##.", "..#", "##."],
  6: [".##", "#..", "###", "#.#", "###"],
  7: ["###", "..#", ".#.", ".#.", ".#."],
  8: ["###", "#.#", "###", "#.#", "###"],
  9: ["###", "#.#", "###", "..#", "##."],
  ".": [".", ".", ".", ".", "#"],
  ":": [".", "#", ".", "#", "."],
  " ": ["..", "..", "..", "..", ".."],
};

function px(x, y, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, 1, 1);
}

function sprite(rows, x, y) {
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) if (C[row[i]]) px(x + i, y + j, C[row[i]]);
  });
}

function text(str, x, y, color) {
  for (const ch of str) {
    const glyph = FONT[ch];
    glyph.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] === "#") px(x + i, y + j, color);
    });
    x += glyph[0].length + 1;
  }
}

// Shown before today's time and scroll distance.
const CLOCK = [".###.", "#.#.#", "#.###", "#...#", ".###."];
const DOWN = ["..#..", "..#..", "#.#.#", ".###.", "..#.."];

function icon(rows, x, y, color) {
  rows.forEach((row, j) => [...row].forEach((c, i) => c === "#" && px(x + i, y + j, color)));
}

// "today:" in the bottom left, with a line for each number under it.
function todayText() {
  const top = H - 8 - today.length * 8;
  text("today:", 6, top, UNDERWATER);
  today.forEach(([picture, line], i) => {
    icon(picture, 6, top + 8 + i * 8, UNDERWATER);
    text(line, 14, top + 8 + i * 8, UNDERWATER);
  });
}

function sparkle(x, y) {
  px(x, y, SPARK);
  px(x - 1, y, SPARK);
  px(x + 1, y, SPARK);
  px(x, y - 1, SPARK);
  px(x, y + 1, SPARK);
}

// How far down the water's surface is at x. The storm has steep peaks, and everything else has small waves.
function surface(x, tick) {
  if (!STORM) return 42 + Math.round(Math.sin((x + (tick % 2) * 4) / 5) * 1.2);
  return 45 - Math.round((1 - Math.abs(Math.sin(x / 17 - tick * 0.4))) ** 1.6 * 10);
}

function water(tick) {
  const frame = tick % 2;
  for (let x = 0; x < W; x++) {
    const wave = Math.sin((x + frame * 4) / 5);
    const top = surface(x, tick);
    ctx.fillStyle = SEA.body;
    ctx.fillRect(x, top, 1, H - top);
    ctx.fillStyle = SEA.deep;
    ctx.fillRect(x, 55, 1, H - 55);
    px(x, top, SEA.line);
    if (STORM ? top < 39 : wave < -0.92) px(x, top - 1, SEA.foam); // little caps on the crests
  }
  // diagonal light streaks in the water, drifting with the frame and staying clear of today's numbers
  const streaks = [[13, 47], [38, 47], [55, 50], [66, 58], [79, 51], [91, 56], [52, 63], [84, 62], [73, 65]];
  for (const [sx, sy] of streaks) {
    const x0 = (sx + frame * 2) % W;
    for (let i = 0; i < 3; i++) px((x0 + i) % W, sy - i, SEA.streak);
  }
}

// What's on the phone: text lines (a) and pink pictures (p).
// The screen shows 6 rows of it and moves down the feed one row per tick, forever.
const FEED = ["aa.", "...", "ppp", "ppp", "...", "aaa", "a..", "...", "ppp", "ppp", "...", "aa.", "aaa", "..."];

function phone(x, y, tick) {
  ctx.fillStyle = C.k;
  ctx.fillRect(x, y, 5, 8);
  for (let j = 0; j < 6; j++) {
    const row = FEED[(j + tick) % FEED.length];
    for (let i = 0; i < 3; i++) {
      px(x + 1 + i, y + 1 + j, row[i] === "a" ? SEA.line : row[i] === "p" ? C.p : "#eef8fb");
    }
  }
}

// Skies are bands of color from the top down to the horizon, with dithered edges between them.
const SUNSET = [[0, "#e7b6cf"], [12, "#f3bcc6"], [22, "#f8cbb9"], [31, "#fbd9b0"], [38, "#fde6bd"]];
const DUSK = [[0, "#a7b1d6"], [10, "#b7b2d5"], [19, "#cdb9d3"], [27, "#e6c5c9"], [33, "#f6d6ae"], [38, "#fce4a4"]];
const STORMY = [[0, "#232b3b"], [8, "#2c3749"], [16, "#374559"], [24, "#43536a"], [31, "#566a7e"], [37, "#7d929c"]];
const ICY = [[0, "#b3d1e6"], [9, "#c1dbec"], [18, "#cfe4f1"], [26, "#dcecf5"], [33, "#e9f4f9"], [38, "#f6fbfc"]];
const SUNNY = [[0, "#5fbfee"], [9, "#7fcdf1"], [18, "#9fdaf3"], [26, "#bde6f3"], [33, "#d8f1f0"], [38, "#effae9"]];
const STARRY = [[0, "#060a18"], [9, "#0a1126"], [18, "#0f1833"], [26, "#152042"], [33, "#1c2950"], [38, "#25345e"]];
const SUN = { x: 80, y: 42, r: 9, color: "#ff9f82", core: "#ffb98e", glint: "#ffe2b0" };

function sky(bands) {
  bands.forEach(([top, color], i) => {
    const bottom = bands[i + 1]?.[0] ?? H;
    ctx.fillStyle = color;
    ctx.fillRect(0, top, W, bottom - top);
    // speckle the next band's color into the last two rows of this one
    const next = bands[i + 1]?.[1];
    if (!next) return;
    for (let x = 0; x < W; x++) {
      if (x % 4 === 0) px(x, bottom - 2, next);
      if (x % 2 === 1) px(x, bottom - 1, next);
    }
  });
}

// Sunset theme: a big sun sinking behind the water.
function sun() {
  for (let y = SUN.y - SUN.r; y <= SUN.y; y++) {
    for (let x = SUN.x - SUN.r; x <= SUN.x + SUN.r; x++) {
      const d = (x - SUN.x) ** 2 + (y - SUN.y) ** 2;
      if (d <= SUN.r ** 2) px(x, y, d <= (SUN.r - 3) ** 2 ? SUN.core : SUN.color);
    }
  }
}

// the sun's reflection: short warm lines on the water that shimmer between frames
function sunGlints(frame) {
  const lines = [[45, 12], [48, 9], [51, 6], [54, 4], [57, 2]];
  lines.forEach(([y, half], i) => {
    const shift = (i + frame) % 2 ? 1 : -1;
    ctx.fillStyle = SUN.glint;
    ctx.fillRect(SUN.x - half + shift, y, half * 2, 1);
  });
}

// Winter cliffs theme: snow falling, and settling on the flying seal's back.
const SNOW = "#f7f6fc";
function snowfall(tick) {
  for (let i = 0; i < 24; i++) px((i * 37 + (tick >> 1)) % W, (i * 17 + tick * (1 + (i % 2))) % 42, SNOW);
}
function snowOnSeal(x, y) {
  for (let i = 9; i < 29; i++) {
    const top = LEAP_A.findIndex((row) => row[i] !== ".");
    ctx.fillStyle = SNOW;
    ctx.fillRect(x + i, y + top - 1, 1, 2);
  }
}

// Winter storm theme: sleet blowing sideways.
function sleet(tick) {
  for (let i = 0; i < 26; i++) {
    const y = (i * 17 + tick * 13) % 46;
    const x = (i * i * 13 + i * 29 + 200 - y) % W;
    for (let j = 0; j < (i % 3 ? 3 : 1); j++) px(x - j, y + j, i % 3 ? "#7f94a5" : "#f4f8fb");
  }
}

// Frozen sea theme: an iceberg behind the seals, and flat ice on the water.
function iceberg() {
  const heights = [3, 6, 9, 11, 12, 15, 18, 22, 25, 26, 25, 23, 20, 18, 17, 14, 13, 13, 12, 9, 8, 6, 3];
  heights.forEach((tall, i) => {
    for (let y = 0; y < tall; y++) {
      const side = i + y * 0.3; // the faces slant, and get darker away from the sun
      px(30 + i, 43 - tall + y, side < 9 ? "#e6f4fa" : side < 13 ? "#ffffff" : side < 18 ? "#a9d2e5" : "#79b4d0");
    }
  });
}
function iceSheets() {
  for (const [x, y, long] of [[0, 44, 11], [39, 44, 18], [63, 45, 14], [84, 44, 16], [46, 49, 26], [80, 50, 20]]) {
    ctx.fillStyle = SNOW;
    ctx.fillRect(x, y, long, 2);
    ctx.fillStyle = "#b9dcea";
    ctx.fillRect(x + 1, y + 2, long - 2, 1);
  }
}

// A number from 0 to 1 that looks random but is always the same for the same x and y.
function noise(x, y = 0) {
  const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return n - Math.floor(n);
}

// Fills a circle, or the top half of one.
function disc(x, y, r, color, topHalf = false) {
  for (let j = -r; j <= (topHalf ? 0 : r); j++) {
    const half = Math.round(Math.sqrt(r * r - j * j));
    ctx.fillStyle = color;
    ctx.fillRect(x - half, y + j, half * 2 + 1, 1);
  }
}

// Winter storm theme: dark clouds blowing across the top, and lightning now and then.
function stormClouds(tick) {
  for (const [color, y, speed, size] of [["#39475c", 14, 1, 4], ["#2f3b4e", 9, 2, 5], ["#1d2431", 3, 3, 6]]) {
    for (let i = 0; i < 8; i++) {
      const x = ((i * 17 + tick * speed) % 136) - 18;
      const half = size + Math.floor(noise(i, size) * 4);
      for (let j = -half; j <= half; j++) {
        const tall = Math.round(Math.sqrt(half * half - j * j) * 0.55);
        ctx.fillStyle = color;
        ctx.fillRect(x + j, y - tall, 1, tall * 2);
      }
    }
  }
}
function lightning(tick) {
  if (tick % 12 > 1) return;
  const strike = Math.floor(tick / 12);
  if (tick % 12 === 0) {
    ctx.fillStyle = "#c9dcff22";
    ctx.fillRect(0, 0, W, 42);
  }
  let x = 30 + Math.round(noise(strike, 1) * 30);
  for (let y = 12; y < 42; y += 3) {
    const next = x + Math.round((noise(y, strike) - 0.5) * 6);
    for (let j = 0; j < 3; j++) px(Math.round(x + ((next - x) * j) / 3), y + j, tick % 12 ? "#b9c9e8" : "#ffffff");
    x = next;
  }
}

// Frozen sea theme: a pale sun low in the sky, with a ring of light around it from the ice in the air.
function haloSun() {
  for (let i = 0; i < 48; i++) {
    const turn = (i / 48) * Math.PI * 2;
    if (i % 3) px(Math.round(16 + Math.cos(turn) * 8), Math.round(22 + Math.sin(turn) * 8), "#fff3d6");
  }
  disc(16, 22, 3, "#fff6df");
  for (const side of [-8, 8]) {
    ctx.fillStyle = "#ffe6b8";
    ctx.fillRect(16 + side - 1, 21, 3, 3);
  }
}
function farIcebergs() {
  for (const [x, long, tall] of [[58, 12, 3], [74, 8, 2], [86, 14, 4]]) {
    for (let i = 0; i < long; i++) {
      const height = Math.min(tall, Math.round(Math.min(i, long - i) * 0.8));
      ctx.fillStyle = i < long / 2 ? "#dcebf4" : "#c3dcea";
      ctx.fillRect(x + i, 42 - height, 1, height + 1);
    }
  }
}

// Beach theme: a bright sun, sand on the left with a palm tree, a seal on a towel under an umbrella, and waves washing up.
const SAND = "#f6dfa8";
function sandTop(x) {
  if (x < 30) return 38;
  if (x < 46) return 38 + ((x - 30) / 16) * 5;
  return 43 + Math.min(1, (x - 46) / 26) ** 1.6 * 32; // slowly at first, then dropping away under the water
}
// Blends two "#rrggbb" colors, from all of the first (0) to all of the second (1).
function mix(a, b, amount) {
  const part = (hex, i) => parseInt(hex.slice(i, i + 2), 16);
  return "#" + [1, 3, 5].map((i) => Math.round(part(a, i) + (part(b, i) - part(a, i)) * amount).toString(16).padStart(2, "0")).join("");
}
function beachSun(tick) {
  for (let i = 0; i < 8; i++) {
    const turn = (i / 8) * Math.PI * 2;
    const long = (i % 2 ? 2 : 3) + (tick % 2);
    for (let r = 0; r < long; r++) px(Math.round(50 + Math.cos(turn) * (7 + r)), Math.round(18 + Math.sin(turn) * (7 + r)), "#ffad2e");
  }
  // flat, with just an edge and a middle, because it's too bright to see any shading
  disc(50, 18, 5, "#ffad2e");
  disc(50, 18, 4, "#ffd84a");
}
function sand() {
  for (let x = 0; x < 72; x++) {
    const top = Math.round(sandTop(x));
    if (top > 43) {
      // clear shallow water over the sand, turning back into the sea as it gets deeper, with the sand fading into it
      const deep = Math.min(1, (top - 44) / 18);
      const shade = (amount, y) => Math.floor(amount * 4 + ((x + y) % 2) * 0.5) / 4;
      for (let y = 43; y < Math.min(top, H); y++) px(x, y, mix("#86d8cf", y >= 55 ? SEA.deep : SEA.body, shade(deep, y)));
      for (let y = top; y < H; y++) px(x, y, mix(y === top ? "#dcb57a" : "#ecca8b", y >= 55 ? SEA.deep : SEA.body, Math.min(0.9, shade(deep * 0.9, y))));
      continue;
    }
    ctx.fillStyle = SAND;
    ctx.fillRect(x, top, 1, H - top);
    ctx.fillStyle = "#ecca8b";
    ctx.fillRect(x, top + 2, 1, H - top);
    if (x > 30) {
      ctx.fillStyle = "#dcb57a";
      ctx.fillRect(x, top, 1, 2);
    }
    if (noise(x, 71) > 0.75) px(x, top + 4 + Math.floor(noise(x, 72) * 6), "#e0b97c");
  }
}
// A wave rushes up the sand and slides back, with a little bump rolling in before it.
function wash(tick) {
  const reach = [0, 0, 7, 4][tick % 4];
  for (let x = 43 - reach; x <= 45; x++) px(x, Math.round(sandTop(x)), x === 43 - reach ? "#ffffff" : "#a6e6e0");
  if (reach) px(43 - reach, Math.round(sandTop(43 - reach)) - 1, "#ffffff");
  const bump = [58, 50, 0, 0][tick % 4];
  if (bump) {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(bump - 2, 41, 4, 1);
    ctx.fillRect(bump - 1, 40, 2, 1);
  }
}
function palm(tick) {
  let top = [1, 38];
  for (let i = 0; i < 21; i++) {
    const x = 1 + Math.round((i / 21) ** 2 * 6);
    ctx.fillStyle = i % 3 === 0 ? "#8a5c33" : "#a8763f";
    ctx.fillRect(x, 38 - i, 2, 1);
    top = [x, 38 - i];
  }
  const [tx, ty] = top;
  ctx.fillStyle = "#6b4423";
  ctx.fillRect(tx, ty + 1, 2, 2);
  const sway = tick % 2;
  for (const [angle, long, droop] of [[-2.8, 7, 0.5], [-2.2, 8, 0.45], [-1.4, 5, 0.2], [-0.8, 8, 0.45], [-0.2, 8, 0.55], [0.4, 6, 0.6]]) {
    for (let i = 0; i < long; i++) {
      const along = i / long;
      const x = Math.round(tx + 1 + Math.cos(angle) * i + sway * along);
      const y = Math.round(ty + Math.sin(angle) * i + droop * i * along * 1.4);
      px(x, y, i % 3 === 0 ? "#2f7d3e" : "#3f9a4c");
      if (i > 1 && i % 2 === 0) px(x, y + 1, "#2f7d3e");
    }
  }
}
function lounging(tick) {
  for (let x = 2; x < 36; x++) {
    ctx.fillStyle = Math.floor(x / 3) % 2 ? "#ff8a7a" : "#fff3e4"; // the towel
    ctx.fillRect(x, 37, 1, 2);
  }
  sprite(tick % 2 ? SIT_B : SIT_A, 4, 38 - SIT_A.length);
  ctx.fillStyle = "#1d2230"; // sunglasses
  ctx.fillRect(24, 27, 4, 2);
  ctx.fillRect(21, 27, 3, 1);
  px(24, 27, "#8fd8ff");
  // the umbrella, leaning over the seal
  for (let i = 0; i < 20; i++) px(37 - Math.round(i * 0.25), 40 - i, "#7a5b45");
  for (let j = 0; j <= 5; j++) {
    const half = Math.round(Math.sqrt(1 - ((5 - j) / 5) ** 2) * 10);
    for (let i = -half; i <= half; i++) px(32 + i, 15 + j, Math.floor(((i + 10) / 20) * 5) % 2 ? "#fff6ec" : "#ff6f61");
  }
  for (let i = -10; i <= 10; i++) if ((i + 10) % 4 < 2) px(32 + i, 21, Math.floor((i + 10) / 4) % 2 ? "#fff6ec" : "#e85a4f");
}

// Night sky theme: the milky way, stars, a full moon, a sailboat far out and moonlight glimmering on the water.
const MOON = "#f4f1dc";
function milkyWay() {
  for (let x = 0; x < W; x++) {
    const y = 40 - x * 0.36 + (noise(Math.floor(x / 6), 81) - 0.5) * 3;
    ctx.fillStyle = "#ffffff0a";
    ctx.fillRect(x, Math.round(y - 7), 1, 14);
    ctx.fillStyle = "#c8d2ff10";
    ctx.fillRect(x, Math.round(y - 4), 1, 8);
    ctx.fillStyle = "#060a1866";
    ctx.fillRect(x, Math.round(y + (noise(Math.floor(x / 4), 83) - 0.3) * 4), 1, 1);
  }
  for (let i = 0; i < 90; i++) {
    const x = Math.floor(noise(i, 85) * W);
    px(x, Math.round(40 - x * 0.36 + (noise(i, 86) + noise(i, 87) - 1) * 9), noise(i, 88) > 0.85 ? "#ffffffb0" : "#c9d3f566");
  }
}
function stars(tick) {
  for (let i = 0; i < 46; i++) {
    const x = Math.floor(noise(i, 91) * W);
    const y = Math.floor(noise(i, 92) ** 1.3 * 38);
    if (i % 2 && (tick + Math.floor(noise(i, 94) * 9)) % 9 === 0) continue; // half of them twinkle
    px(x, y, noise(i, 93) > 0.6 ? "#ffffff" : "#9aa6cf");
  }
}
function moon() {
  disc(50, 22, 7, "#ffffff10");
  disc(50, 22, 4, MOON);
  px(49, 20, "#ddd8bd");
  ctx.fillStyle = "#ddd8bd";
  ctx.fillRect(51, 22, 2, 2);
  px(48, 24, "#ddd8bd");
}
// A little rowboat where the swimming seal usually is, with the seal sitting in it and rowing.
const BOAT = [
  "rr..................rr",
  ".rrrrrrrrrrrrrrrrrrrr.",
  ".bbbbbbbbbbbbbbbbbbbb.",
  "..pppppppppppppppppp..",
  "....dddddddddddddd....",
];
const BOAT_COLORS = { r: "#b9976d", b: "#5e3f2c", p: "#7a543a", d: "#3f2a1e" };
function rowboat(tick) {
  const y = 38 + (tick % 4 === 1 ? 1 : 0);
  sprite(tick % 2 ? HEAD_B : HEAD_A, 15, y - 8);
  const reach = tick % 2 ? 6 : 5; // the oars, sweeping back and forth
  for (const [fromX, side] of [[17, -1], [32, 1]]) {
    for (let i = 0; i <= 5; i++) px(fromX + side * Math.round((reach * i) / 5), y + 1 + i * 0.7, "#8a6a4a");
    px(fromX + side * reach, 44, "#cdd8f3");
  }
  BOAT.forEach((row, j) => [...row].forEach((c, i) => BOAT_COLORS[c] && px(12 + i, y + j, BOAT_COLORS[c])));
  ctx.fillStyle = "#3f2a1e"; // a little lantern at the back
  ctx.fillRect(32, y - 3, 1, 3);
  ctx.fillStyle = "#ffd27a";
  ctx.fillRect(31, y - 5, 3, 2);
}
function moonlight(tick) {
  ctx.fillStyle = "#b9c4e4";
  ctx.fillRect(47, 43, 7, 1);
  for (let down = 2; down < 15; down++) {
    for (let i = 0; i < 2 + down / 5; i++) {
      const seed = down * 7 + i;
      if (noise(seed, 99) < 0.3 || noise(seed, tick % 6) < 0.12) continue; // a few blink
      const across = Math.round(50 + (noise(seed, 96) - 0.5) * (4 + down * 1.2) * 2) + ((tick + seed) % 4 === 0 ? 1 : 0);
      ctx.fillStyle = noise(seed, 98) > 0.5 ? MOON : "#b9c4e4";
      ctx.fillRect(across, 42 + down, 1 + Math.floor(noise(seed, 97) * 3), 1);
    }
  }
}

function draw(frame, tick) {
  if (THEME === "sunset") {
    sky(SUNSET);
    sun();
  } else if (WINTER) {
    sky(DUSK);
    snowfall(tick);
  } else if (STORM) {
    sky(STORMY);
    stormClouds(tick);
    lightning(tick);
  } else if (FROZEN) {
    sky(ICY);
    haloSun();
    farIcebergs();
    iceberg();
    snowfall(tick);
  } else if (BEACH) {
    sky(SUNNY);
    beachSun(tick);
  } else if (NIGHT) {
    sky(STARRY);
    milkyWay();
    stars(tick);
    moon();
  } else {
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, W, H);
  }

  text("sealscroll", 6, 6, INK);

  // leaping seal + the droplets it leaves behind
  const sealY = STORM ? [12, 4, 0, 2, 9, 18][tick % 6] : frame ? 6 : 8; // the storm throws it around
  phone(90, sealY + 9, tick); // drawn first so the flipper wraps over it
  sprite(frame ? LEAP_B : LEAP_A, 60, sealY);
  if (WINTER) snowOnSeal(60, sealY);
  const drops = frame
    ? [[56, 27], [54, 32], [52, 37], [48, 39]]
    : [[57, 24], [55, 29], [53, 34], [51, 38], [49, 38]];
  if (!STORM) {
    for (const [x, y] of drops) px(x, y, SEA.line);
    sparkle(frame ? 96 : 55, frame ? 4 : 8);
  }

  // swimming seal: head first, then the water covers its neck. On the beach it's lying on the sand, and at night it's in a boat.
  const bob = STORM ? surface(25, tick) - 42 : 0;
  if (!BEACH && !NIGHT) sprite(frame ? HEAD_B : HEAD_A, 17, (frame ? 33 : 32) + bob);
  if (STORM) sprite(Array(5).fill(HEAD_A[11]), 17, 44 + bob); // more neck, for when a wave drops
  water(tick);
  if (STORM) sleet(tick);
  if (FROZEN) iceSheets();
  if (THEME === "sunset") sunGlints(frame);
  if (NIGHT) {
    moonlight(tick);
    rowboat(tick);
  }
  if (BEACH) {
    sand();
    wash(tick);
    palm(tick);
    lounging(tick);
  } else if (!NIGHT) {
    px(15, 42 + bob, SEA.foam);
    px(34, 42 + bob, SEA.foam);
    if (frame) px(14, 41 + bob, SEA.foam);
    else px(35, 41 + bob, SEA.foam);
  }

  todayText();
}

// Today's time, and how far you've scrolled if you turned that on, each with its icon.
let today = [];
async function loadToday() {
  const day = new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD in local time
  const saved = await chrome.storage.local.get(null);
  const sites = Object.entries(saved).filter(([key]) => key.startsWith(day)).flatMap(([, data]) => Object.values(data));
  const sum = (stat) => sites.reduce((total, site) => total + site[stat], 0);

  today = [[CLOCK, formatTime(sum("time"))]];
  const origins = chrome.runtime.getManifest().optional_host_permissions;
  if (await chrome.permissions.contains({ origins })) today.push([DOWN, formatScroll(sum("scroll"))]);
}
await loadToday();
chrome.storage.onChanged.addListener(loadToday);

let tick = 0;
draw(0, 0);
setInterval(() => {
  tick++;
  draw(tick % 2, tick);
}, 500);
