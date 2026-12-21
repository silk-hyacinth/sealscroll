// The animal moving beside a username, which is one from sprites.ts or the person's own drawing.
import { useEffect, useState } from "react";
import { PixelArt } from "./PixelArt.tsx";
import { ANIMALS, COLORS, drawingFrames, pickedColors } from "./sprites.ts";

// "custom" means their drawing.
export type AnimalLook = { animal: string | null; drawing: string | null };

export const animalColors: Record<string, string> = { ...COLORS, k: "var(--feathers)" };

// The colors for a drawing, with the digits 0 to 7 as the colors its artist picked. Unlike the birds, a drawing's
// outline doesn't change with the theme, so it always looks the way it did while it was being drawn.
export function withPicked(picked: string[]): Record<string, string> {
  return { ...COLORS, ...Object.fromEntries(picked.map((color, i) => [String(i), color])) };
}

export function Animal({ look, scale = 3 }: { look: AnimalLook; scale?: number }) {
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setFrame((was) => 1 - was), 500);
    return () => clearInterval(timer);
  }, []);

  const name = look.animal ?? "";
  let frames = Object.hasOwn(ANIMALS, name) ? ANIMALS[name] : ANIMALS.puffin;
  let colors = animalColors;
  if (name === "custom" && look.drawing) {
    frames = drawingFrames(look.drawing);
    colors = withPicked(pickedColors(look.drawing));
  }
  return <PixelArt rows={frames[frame]} colors={colors} scale={scale} />;
}
