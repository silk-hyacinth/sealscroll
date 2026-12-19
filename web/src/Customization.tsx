// The customization section of settings, for picking a theme and an animal.
import { Animal } from "./Animal.tsx";
import type { Look } from "./look.ts";
import { ANIMALS } from "./sprites.ts";
import { FLAT_COLORS } from "./themes/flat.ts";
import { themes } from "./themes/index.ts";

type Props = { look: Look; previewLook: (look: Look) => void; saveLook: (look: Look) => void };

export function Customization({ look, previewLook, saveLook }: Props) {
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
          <button key={animal} aria-pressed={animal === look.animal} onClick={() => saveLook({ ...look, animal })}>
            <Animal name={animal} scale={2} />
            {animal}
          </button>
        ))}
      </div>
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
