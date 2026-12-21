// The editor for drawing your own animal, in settings under "customization".
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Animal, withPicked } from "./Animal.tsx";
import { PixelArt } from "./PixelArt.tsx";
import { COLORS, DRAWING_HEIGHT, DRAWING_WIDTH, drawingFrames, MAX_PICKED, pickedColors } from "./sprites.ts";

const BLANK = ".".repeat(DRAWING_WIDTH * DRAWING_HEIGHT);

type Props = { drawing: string | null; onSave: (drawing: string) => void };

export function DrawAnimal({ drawing, onSave }: Props) {
  // Both frames, each as one long string with a letter per square. Undo goes back through the older versions.
  const [frames, setFrames] = useState(() => (drawing ? drawingFrames(drawing).map((rows) => rows.join("")) : [BLANK, BLANK]));
  const [older, setOlder] = useState<string[][]>([]);
  const [picked, setPicked] = useState(() => (drawing ? pickedColors(drawing) : [])); // colors from the color picker
  const [color, setColor] = useState("k");
  const [full, setFull] = useState(false); // whether they tried to pick too many colors
  const [saved, setSaved] = useState(false);
  const editor = useRef<HTMLDivElement>(null);
  const colors = withPicked(picked);

  // It opens at the bottom of the settings, so this scrolls down to it. The braces matter: Chrome's
  // scrollIntoView returns a promise, and React would try to run whatever this returns when the editor closes.
  useEffect(() => {
    editor.current?.scrollIntoView({ block: "nearest" });
  }, []);

  function remember() {
    setOlder([...older.slice(-49), frames]);
    setSaved(false);
  }

  function replace(next: string[]) {
    remember();
    setFrames(next);
  }

  function undo() {
    setFrames(older[older.length - 1]);
    setOlder(older.slice(0, -1));
    setSaved(false);
  }

  // Colors in some squares of one frame.
  function paint(which: number, squares: number[]) {
    setFrames((was) => was.map((frame, i) => {
      if (i !== which) return frame;
      const letters = [...frame];
      for (const square of squares) letters[square] = color;
      return letters.join("");
    }));
  }

  // A color from the color picker becomes a digit, 0 to 7, for the squares.
  function pickColor(hex: string) {
    setFull(false);
    const at = picked.indexOf(hex);
    if (at >= 0) return setColor(String(at));
    // Once there are 8, a new one takes the place of one that isn't in the drawing, even after undoing.
    const free = picked.length < MAX_PICKED
      ? picked.length
      : picked.findIndex((_, i) => ![frames, ...older].flat().some((frame) => frame.includes(String(i))));
    if (free < 0) return setFull(true);
    const next = [...picked];
    next[free] = hex;
    setPicked(next);
    setColor(String(free));
    setSaved(false);
  }

  function save() {
    // With only one frame drawn, the animal stays still instead of blinking in and out.
    const [a, b] = frames;
    const both = a === BLANK ? [b, b] : b === BLANK ? [a, a] : frames;
    setFrames(both);
    onSave(both.join("") + picked.join(""));
    setSaved(true);
  }

  return (
    <div className="draw" ref={editor}>
      <div className="colors">
        {Object.keys(COLORS).map((letter) => (
          <button
            key={letter}
            className="swatch"
            style={{ background: colors[letter] }}
            aria-label={`color ${COLORS[letter]}`}
            aria-pressed={letter === color}
            onClick={() => setColor(letter)}
          />
        ))}
        {picked.map((hex, i) => (
          <button
            key={i}
            className="swatch"
            style={{ background: hex }}
            aria-label={`color ${hex}`}
            aria-pressed={String(i) === color}
            onClick={() => setColor(String(i))}
          />
        ))}
        <label>
          <input
            type="color"
            defaultValue="#e07a5f"
            // The browser's own change event comes once, when the picker closes, so dragging around in it
            // doesn't fill up the colors.
            ref={(input) => {
              if (input) input.onchange = () => pickColor(input.value);
            }}
          />
          color picker
        </label>
        <button className="link" aria-pressed={color === "."} onClick={() => setColor(".")}>eraser</button>
        {full && <small role="status">you can pick up to {MAX_PICKED} of your own colors. erase one to pick another</small>}
      </div>

      <div className="frames">
        {frames.map((frame, i) => (
          <Frame key={i} name={`frame ${i + 1}`} frame={frame} colors={colors} onStart={remember} onPaint={(squares) => paint(i, squares)} />
        ))}
      </div>

      <div className="tools">
        <button className="link" disabled={!older.length} onClick={undo}>undo</button>
        <button className="link" onClick={() => replace([frames[0], frames[0]])}>copy frame 1 to frame 2</button>
        <button className="link" onClick={() => replace([BLANK, BLANK])}>clear</button>
        <Animal look={{ animal: "custom", drawing: frames.join("") + picked.join("") }} />
        <button className="button" disabled={frames.every((frame) => frame === BLANK)} onClick={save}>save</button>
        <small role="status">{saved && "saved!"}</small>
      </div>
    </div>
  );
}

type FrameProps = {
  name: string;
  frame: string;
  colors: Record<string, string>;
  onStart: () => void;
  onPaint: (squares: number[]) => void;
};

// One of the two grids you draw on.
function Frame({ name, frame, colors, onStart, onPaint }: FrameProps) {
  const last = useRef<[number, number] | null>(null); // the square the mouse was just on, while it's held down

  function draw(e: PointerEvent<HTMLDivElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    const x = Math.floor(((e.clientX - box.left) / box.width) * DRAWING_WIDTH);
    const y = Math.floor(((e.clientY - box.top) / box.height) * DRAWING_HEIGHT);

    // A fast mouse skips over squares, so this fills in the line from the last one.
    const [fromX, fromY] = last.current ?? [x, y];
    const steps = Math.max(Math.abs(x - fromX), Math.abs(y - fromY), 1);
    const squares = [];
    for (let i = 0; i <= steps; i++) {
      const atX = Math.round(fromX + ((x - fromX) * i) / steps);
      const atY = Math.round(fromY + ((y - fromY) * i) / steps);
      if (atX >= 0 && atX < DRAWING_WIDTH && atY >= 0 && atY < DRAWING_HEIGHT) squares.push(atY * DRAWING_WIDTH + atX);
    }
    last.current = [x, y];
    onPaint(squares);
  }

  return (
    <figure>
      <figcaption>{name}</figcaption>
      <div
        className="canvas"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId); // keeps drawing if you slide off the edge and back
          onStart();
          draw(e);
        }}
        onPointerMove={(e) => last.current && draw(e)}
        onPointerUp={() => (last.current = null)}
        onPointerCancel={() => (last.current = null)}
      >
        <PixelArt rows={drawingFrames(frame)[0]} colors={colors} scale={1} />
      </div>
    </figure>
  );
}
