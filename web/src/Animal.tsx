// The animal moving beside a username, which is one from sprites.ts or the person's own drawing.
import { useEffect, useState } from "react";
import { PixelArt } from "./PixelArt.tsx";
import { ANIMALS, COLORS, drawingFrames } from "./sprites.ts";

// "custom" means their drawing.
export type AnimalLook = { animal: string | null; drawing: string | null };

export const animalColors: Record<string, string> = { ...COLORS, k: "var(--feathers)" };

export function Animal({ look, scale = 3 }: { look: AnimalLook; scale?: number }) {
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setFrame((was) => 1 - was), 500);
    return () => clearInterval(timer);
  }, []);

  const name = look.animal ?? "";
  let frames = Object.hasOwn(ANIMALS, name) ? ANIMALS[name] : ANIMALS.puffin;
  if (name === "custom" && look.drawing) frames = drawingFrames(look.drawing);
  return <PixelArt rows={frames[frame]} colors={animalColors} scale={scale} />;
}
