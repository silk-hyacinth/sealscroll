// The pixel art icons at the top of every page. Each # is one pixel.
import { PixelArt } from "./PixelArt.tsx";

const GEAR = [
  "....###....",
  ".##.###.##.",
  ".#########.",
  "..###.###..",
  "####...####",
  "###.....###",
  "####...####",
  "..###.###..",
  ".#########.",
  ".##.###.##.",
  "....###....",
];

const HEAD = [
  "...#####...",
  "..#######..",
  "..#######..",
  "..#######..",
  "..#######..",
  "...#####...",
  "...........",
  "..#######..",
  ".#########.",
  "###########",
  "###########",
];

export function Gear() {
  return <PixelArt rows={GEAR} colors={{ "#": "currentColor" }} scale={2} />;
}

export function Head() {
  return <PixelArt rows={HEAD} colors={{ "#": "currentColor" }} scale={2} />;
}
