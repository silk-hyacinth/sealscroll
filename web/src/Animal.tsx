// The animal moving beside a username, such as a puffin.
import { useEffect, useState } from "react";
import { PixelArt } from "./PixelArt.tsx";
import { ANIMALS, COLORS } from "./sprites.ts";

const colors = { ...COLORS, k: "var(--feathers)" };

export function Animal({ name, scale = 3 }: { name: string; scale?: number }) {
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setFrame((was) => 1 - was), 500);
    return () => clearInterval(timer);
  }, []);

  return <PixelArt rows={(ANIMALS[name] ?? ANIMALS.puffin)[frame]} colors={colors} scale={scale} />;
}
