// The customization section of settings, for picking a theme and an animal.
import { useState } from "react";
import { Animal } from "./Animal.tsx";
import { DrawAnimal } from "./DrawAnimal.tsx";
import type { Look } from "./look.ts";
import { ANIMALS } from "./sprites.ts";
import { FLAT_COLORS } from "./themes/flat.ts";
import { themes } from "./themes/index.ts";

type Props = { look: Look; previewLook: (look: Look) => void; saveLook: (look: Look) => void };

export function Customization({ look, previewLook, saveLook }: Props) {
  const [drawing, setDrawing] = useState(false); // whether the editor is open

  function pickAnimal(animal: string) {
    saveLook({ ...look, animal });
    setDrawing(false);
  }

  // Someone who hasn't drawn anything keeps their old animal until they save.
  function openEditor() {
    if (look.drawing) saveLook({ ...look, animal: "custom" });
    setDrawing(true);
  }

  return (
    <>
      <h3>theme</h3>
      <ul className="themes">
        <li>
          <button className="link" disabled>custom</button> <small>coming soon</small>
        </li>
        {Object.keys(themes).map((theme) => (
          <li key={theme}>
            <button className="link" aria-pressed={theme === look.theme} onClick={() => saveLook({ ...look, theme })}>
              {theme}
            </button>
            {theme === "flat" && <FlatColors look={look} previewLook={previewLook} saveLook={saveLook} />}
          </li>
        ))}
      </ul>

      <h3>profile animal</h3>
      <div className="animals">
        {Object.keys(ANIMALS).map((animal) => (
          <button key={animal} aria-pressed={animal === look.animal} onClick={() => pickAnimal(animal)}>
            <Animal look={{ animal, drawing: null }} scale={2} />
            {animal}
          </button>
        ))}
        <button aria-pressed={look.animal === "custom"} onClick={openEditor}>
          {look.drawing ? <Animal look={{ animal: "custom", drawing: look.drawing }} scale={2} /> : <b>?</b>}
          custom
        </button>
      </div>
      {drawing && (
        <DrawAnimal drawing={look.drawing} onSave={(drawing) => saveLook({ ...look, animal: "custom", drawing })} />
      )}
    </>
  );
}

function FlatColors({ look, previewLook, saveLook }: Props) {
  const pickColor = (color: string) => saveLook({ ...look, theme: "flat", color });

  return (
    <div className="colors">
      {FLAT_COLORS.map((color) => (
        <button
          key={color}
          className="swatch"
          title={color}
          style={{ background: color }}
          aria-label={color}
          aria-pressed={look.theme === "flat" && look.color === color}
          onClick={() => pickColor(color)}
        />
      ))}
      <label>
        <input
          type="color"
          value={look.color}
          // React calls onChange the whole time you drag, so that only previews the color.
          // The browser's own change event comes once at the end, and that's when it saves.
          onChange={(e) => previewLook({ ...look, theme: "flat", color: e.target.value })}
          ref={(input) => {
            if (input) input.onchange = () => pickColor(input.value);
          }}
        />
        color picker
      </label>
    </div>
  );
}
