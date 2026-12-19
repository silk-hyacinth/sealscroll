// sealscroll popup: a small pixel-art scene with two frames.
// Everything is drawn at 100x74 "real" pixels and scaled up 3x by CSS.

import { formatScroll, formatTime } from "./format.js";
import { THEME } from "./theme.js";

const W = 100;
const H = 74;
const ctx = document.getElementById("scene").getContext("2d");

const WINTER = THEME === "winter cliffs";

// set by the theme
const styles = getComputedStyle(document.documentElement);
const PAPER = styles.getPropertyValue("--paper").trim();
const INK = styles.getPropertyValue("--ink").trim();
const UNDERWATER = getComputedStyle(document.querySelector("nav")).color; // the same as the links
const SEA = WINTER
  ? { line: "#4d8794", body: "#7fb0b8", deep: "#5b919c", streak: "#a9ced1", foam: "#ffffff" }
  : { line: "#4fa6c8", body: "#86cfe3", deep: "#74c2da", streak: "#b3e4ef", foam: "#ffffff" };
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

function water(frame) {
  const shift = frame * 4;
  for (let x = 0; x < W; x++) {
    const wave = Math.sin((x + shift) / 5);
    const top = 42 + Math.round(wave * 1.2);
    ctx.fillStyle = SEA.body;
    ctx.fillRect(x, top, 1, H - top);
    ctx.fillStyle = SEA.deep;
    ctx.fillRect(x, 55, 1, H - 55);
    px(x, top, SEA.line);
    if (wave < -0.92) px(x, top - 1, SEA.foam); // little caps on the crests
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

function draw(frame, tick) {
  if (THEME === "sunset") {
    sky(SUNSET);
    sun();
  } else if (WINTER) {
    sky(DUSK);
    snowfall(tick);
  } else {
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, W, H);
  }

  text("sealscroll", 6, 6, INK);

  // leaping seal + the droplets it leaves behind
  const sealY = frame ? 6 : 8;
  phone(90, sealY + 9, tick); // drawn first so the flipper wraps over it
  sprite(frame ? LEAP_B : LEAP_A, 60, sealY);
  if (WINTER) snowOnSeal(60, sealY);
  const drops = frame
    ? [[56, 27], [54, 32], [52, 37], [48, 39]]
    : [[57, 24], [55, 29], [53, 34], [51, 38], [49, 38]];
  for (const [x, y] of drops) px(x, y, SEA.line);
  sparkle(frame ? 96 : 55, frame ? 4 : 8);

  // swimming seal: head first, then the water covers its neck
  sprite(frame ? HEAD_B : HEAD_A, 17, frame ? 33 : 32);
  water(frame);
  if (THEME === "sunset") sunGlints(frame);
  px(15, 42, SEA.foam);
  px(34, 42, SEA.foam);
  if (frame) px(14, 41, SEA.foam);
  else px(35, 41, SEA.foam);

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
