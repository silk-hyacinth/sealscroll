// A dark hurricane over rough water, with wind, sleet, lightning and a seal that keeps getting thrown into the air.
import type { Art, Theme } from "./index.ts";
import { drawSky, noise } from "./sky.ts";

export const winterStorm: Theme = {
  colors: () => ({
    "--paper": "#2b3547",
    "--ink": "#f4f7fa",
    "--faded": "#dde4ec",
    "--level0": "#ffffff24", // see-through white, so the sky shows
    "--level1": "#6f9ab5",
    "--level2": "#96bfd3",
    "--level3": "#c0dfea",
    "--level4": "#f5fcff",
    "--feathers": "#8a93a6", // so the birds show up on the dark sky
    "--on-water": "#eef5f8",
    "--ground": "68", // the waves and seal go higher than usual, so the page leaves more room
  }),
  fps: 12,
  sea: { line: "#9cc3cf", body: "#44697c", deep: "#34546a", streak: "#5f8798", foam: "#f2f8fa" },
  waves,
  seal: tumble,
  behind(art) {
    skyAndClouds(art);
    lightning(art);
    waterspout(art);
    farWaves(art);
  },
  inFront(art) {
    splashes(art);
    sleet(art);
  },
};

// Steep peaks with wide dips between them, and smaller chop on top. Up is negative.
function waves(x: number, time: number) {
  const peak = (1 - Math.abs(Math.sin(x / 27 - time * 0.8))) ** 1.6;
  return 4 - peak * 13 - Math.sin(x / 6 + time * 2.4) * 1.2;
}

const JUMP = 3.4; // seconds from one jump to the next
const IN_AIR = 0.78; // how much of that is spent flying, and the rest is underwater

// Up and back down, doing one backflip on the way.
function tumble(time: number) {
  const part = (time % JUMP) / JUMP / IN_AIR;
  if (part > 1) return { x: 0, y: 60, turns: 0 };
  return { x: Math.round(part * 30 - 15), y: Math.round(44 - 4 * part * (1 - part) * 62), turns: 4 - Math.floor(part * 4 + 0.5) };
}

function skyAndClouds(art: Art) {
  const { width, horizon, time, box } = art;
  drawSky(art, [["#232b3b", 0], ["#2c3749", 0.2], ["#374559", 0.42], ["#43536a", 0.62], ["#566a7e", 0.8], ["#7d929c", 0.92]]);

  // Rows of clouds blowing across the top. The lower ones are lighter and slower.
  const rows = [["#39475c", 0.2, 3, 7], ["#2f3b4e", 0.12, 5, 9], ["#1d2431", 0.03, 8, 11]] as const;
  for (const [color, down, speed, size] of rows) {
    const gap = 17;
    const count = Math.ceil(width / gap) + 4;
    for (let i = 0; i < count; i++) {
      const x = ((i * gap + time * speed) % (count * gap)) - gap * 2;
      const half = size + Math.floor(noise(i, size) * 9);
      const y = Math.round(down * horizon + noise(i, size + 1) * 5);
      cloud(box, Math.round(x), y, half, color);
    }
  }
}

// One puff of cloud, as wide as two halves.
function cloud(box: Art["box"], x: number, y: number, half: number, color: string) {
  for (let j = -half; j <= half; j++) {
    const tall = Math.round(Math.sqrt(half * half - j * j) * 0.55);
    box(x + j, y - tall, 1, tall * 2, color);
  }
}

// One bolt every 9 seconds, somewhere new each time, with a soft glow instead of a bright flash.
function lightning({ width, horizon, time, box }: Art) {
  const strike = Math.floor(time / 9);
  const since = time - strike * 9;
  if (since > 0.45) return;

  if (since < 0.2) box(0, 0, width, horizon, "#c9dcff1c");
  let x = Math.round(width * (0.3 + noise(strike, 1) * 0.35));
  for (let y = Math.round(horizon - 52); y < horizon; y += 4) {
    const next = x + Math.round((noise(y, strike) - 0.5) * 9);
    for (let j = 0; j < 4; j++) box(Math.round(x + ((next - x) * j) / 4), y + j, 2, 1, since < 0.2 ? "#ffffff" : "#b9c9e8");
    if (noise(y, strike + 9) > 0.7) for (let j = 1; j < 7; j++) box(x + (noise(y) > 0.5 ? j : -j), y + j, 1, 1, "#b9c9e8");
    x = next;
  }
}

// The hurricane's funnel, reaching down to the water and swaying.
function waterspout({ width, horizon, time, box }: Art) {
  const tall = 50;
  for (let i = 0; i < tall; i++) {
    const up = i / tall; // 0 at the water, 1 at the top
    const half = Math.round(2 + up ** 1.9 * 24);
    const sway = Math.sin(time * 1.1 + up * 3.5) * 4 * (1 - up * 0.5);
    const x = Math.round(width * 0.44 + sway);
    const y = horizon - i;
    box(x - half, y, half * 2, 1, "#33404f");
    box(x - half + 1, y, Math.max(1, Math.round(half * 0.5)), 1, "#465668");
    // pale bands winding around it
    const around = Math.sin(time * 7 - i * 0.55);
    if (i % 3 === 0) box(x + Math.round(around * half * 0.6) - Math.ceil(half / 4), y, Math.ceil(half / 2), 1, "#7f93a3");
  }
  // the low cloud it hangs from
  for (let i = 0; i < 11; i++) {
    const x = Math.round(width * 0.44 + (i - 5) * 8 + Math.sin(time + i) * 2);
    cloud(box, x, horizon - tall - Math.round(noise(i, 14) * 3), 12 - Math.abs(i - 5), "#33404f");
  }
  // water flying around the bottom
  for (let i = 0; i < 16; i++) {
    const turn = time * 5 + i * 1.7;
    const x = Math.round(width * 0.44 + Math.sin(turn) * (5 + noise(i) * 10));
    box(x, horizon - Math.floor(noise(i, 3) * 11), 1, 1, i % 2 ? "#dfeaf0" : "#9db4c0");
  }
}

// A darker row of waves behind the main ones.
function farWaves({ width, horizon, time, box }: Art) {
  for (let x = 0; x < width; x++) {
    const top = horizon - 4 + Math.round(waves(x * 1.5 + 40, time * 0.7) * 0.6);
    box(x, top, 1, horizon + 14 - top, "#33505f");
    box(x, top, 1, 1, "#6f919f");
  }
}

// Foam running down the faces of the waves, spray off the tops, and a splash where the seal comes out and goes in.
function splashes({ width, horizon, time, box }: Art) {
  for (let x = 0; x < width; x++) {
    const here = waves(x, time);
    const top = horizon + Math.round(here);
    if (here < -5) {
      box(x, top, 1, 2, "#f2f8fa");
      if (noise(x, Math.floor(time * 6)) > 0.6) box(x + 2, top - 1 - Math.floor(noise(x, 8) * 5), 1, 1, "#e3eef2");
    }
    if (here < 0 && (x + Math.floor(time * 4)) % 9 < 2) box(x, top + 4, 1, 1, "#a9cad4");
  }

  const since = time % JUMP;
  for (const [start, shift] of [[0, -15], [JUMP * IN_AIR - 0.15, 15]]) {
    const part = (since - start) / 0.7;
    if (part < 0 || part > 1) continue;
    const middle = Math.round(width * 0.8) + shift;
    for (let i = 0; i < 26; i++) {
      const out = (noise(i, 11) - 0.5) * 46 * part;
      const up = (10 + noise(i, 12) * 22) * 4 * part * (1 - part) * 0.8;
      box(Math.round(middle + out), Math.round(horizon - 2 - up), i % 3 ? 1 : 2, 1, "#f2f8fa");
    }
  }
}

// Rain and snow blowing sideways.
function sleet({ width, horizon, time, box }: Art) {
  const tall = horizon + 8;
  for (let i = 0; i < width / 3; i++) {
    const fall = (noise(i, 1) * tall + time * (70 + noise(i, 2) * 50)) % tall;
    const x = Math.round((noise(i, 3) * width + width * 2 - fall * 0.9 + Math.floor(noise(i, 1) + time) * 31) % width);
    const y = Math.round(fall);
    if (i % 4 === 0) box(x, y, 1, 1, "#f4f8fb");
    else for (let j = 0; j < 4; j++) box(x - j, y + j, 1, 1, "#a7bccb5e");
  }
}
