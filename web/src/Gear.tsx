// The pixel art settings icon.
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

export function Gear() {
  return <PixelArt rows={GEAR} colors={{ "#": "currentColor" }} scale={2} />;
}
