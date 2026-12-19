// The pixel art behind every page, with the seals and water at the bottom and the theme's art around them.
import { useEffect, useRef } from "react";
import { COLORS, HEAD_A, HEAD_B, LEAP_A, LEAP_B } from "./sprites.ts";
import type { Art, Sea, Theme } from "./themes/index.ts";

const WATER = 22; // how many art pixels deep the water is
const H = 64; // the seals and water are drawn in a strip this tall, along the bottom

const BLUE_SEA: Sea = { line: "#4fa6c8", body: "#86cfe3", deep: "#74c2da", streak: "#b3e4ef", foam: "#ffffff" };
const SPARK = "#e9a94f";

// What's on the phone: text lines (a) and pink pictures (p). It moves up one row per tick.
const FEED = ["aa.", "...", "ppp", "ppp", "...", "aaa", "a..", "...", "ppp", "ppp", "...", "aa.", "aaa", "..."];

function draw(ctx: CanvasRenderingContext2D, theme: Theme, tick: number) {
  const W = ctx.canvas.width;
  const frame = tick % 2;
  const sea = theme.sea ?? BLUE_SEA;

  function box(x: number, y: number, w: number, h: number, color: string) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }
  function sprite(rows: string[], x: number, y: number) {
    rows.forEach((row, j) => [...row].forEach((c, i) => COLORS[c] && box(x + i, y + j, 1, 1, COLORS[c])));
  }

  const art: Art = { width: W, horizon: ctx.canvas.height - WATER, tick, box, sprite };
  ctx.clearRect(0, 0, W, ctx.canvas.height);
  theme.behind?.(art);

  ctx.save();
  ctx.translate(0, ctx.canvas.height - H); // from here on, row 0 is the top of the strip

  // leaping seal on the right, with its phone, droplets and a sparkle
  const x = Math.round(W * 0.8) - 17;
  const y = frame ? 6 : 8;
  box(x + 30, y + 9, 5, 8, COLORS.k); // drawn first so the flipper wraps over it
  for (let j = 0; j < 6; j++) {
    [...FEED[(j + tick) % FEED.length]].forEach((c, i) => {
      box(x + 31 + i, y + 10 + j, 1, 1, c === "a" ? sea.line : c === "p" ? COLORS.p : "#eef8fb");
    });
  }
  sprite(frame ? LEAP_B : LEAP_A, x, y);
  theme.onSeal?.(art, x, y);
  const drops = frame ? [[4, 27], [6, 32], [8, 37], [12, 39]] : [[3, 24], [5, 29], [7, 34], [9, 38], [11, 38]];
  for (const [dx, dy] of drops) box(x - dx, dy, 1, 1, sea.line);
  const [sx, sy] = frame ? [x + 36, 4] : [x - 5, 8];
  box(sx - 1, sy, 3, 1, SPARK);
  box(sx, sy - 1, 1, 3, SPARK);

  // swimming seal on the left: head first, then the water covers its neck
  const head = Math.round(W * 0.15);
  if (!theme.hideSwimmer) sprite(frame ? HEAD_B : HEAD_A, head, frame ? 33 : 32);

  for (let i = 0; i < W; i++) {
    const wave = Math.sin((i + frame * 4) / 5);
    const top = 42 + Math.round(wave * 1.2);
    box(i, top, 1, H - top, sea.body);
    box(i, 55, 1, H - 55, sea.deep);
    box(i, top, 1, 1, sea.line);
    if (wave < -0.92) box(i, top - 1, 1, 1, sea.foam); // little caps on the crests
  }
  // light streaks in the water
  for (let i = 0; i * 12 < W; i++) {
    const depth = 50 + ((i * 7) % 12);
    for (let j = 0; j < 3; j++) box(i * 12 + frame * 2 + j, depth - j, 1, 1, sea.streak);
  }
  if (!theme.hideSwimmer) {
    box(head - 2, 42, 1, 1, sea.foam);
    box(head + 17, 42, 1, 1, sea.foam);
  }

  ctx.restore();
  theme.inFront?.(art);
}

export function Scene({ theme }: { theme: Theme }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    let tick = 0;

    function resize() {
      const pixel = parseInt(getComputedStyle(canvas).getPropertyValue("--pixel")); // set in style.css
      canvas.width = Math.ceil(canvas.clientWidth / pixel);
      canvas.height = Math.ceil(canvas.clientHeight / pixel);
      draw(ctx, theme, tick);
    }
    const watcher = new ResizeObserver(resize); // also runs once at the start
    watcher.observe(canvas);
    const timer = setInterval(() => draw(ctx, theme, ++tick), 500);

    // React runs this before drawing a different theme.
    return () => {
      watcher.disconnect();
      clearInterval(timer);
    };
  }, [theme]);

  return <canvas ref={ref} className="scene" aria-hidden="true" />;
}
