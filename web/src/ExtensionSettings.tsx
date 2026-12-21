// The extension section of settings, for choosing what sealscroll sees. People land here after installing it.
import { useEffect, useState } from "react";
import { CATEGORIES } from "./categories.ts";
import { askExtension, STORE_URL } from "./extension.ts";

type Sees = { sees: string[]; blacklist: string[]; whitelist: string[]; scroll: boolean };

export function ExtensionSettings() {
  const [settings, setSettings] = useState<Sees | null>(); // undefined while loading, null if there's no extension

  // Checks again when you come back to this tab, in case something was changed in another one.
  useEffect(() => {
    const load = () => askExtension({ type: "getSees" }).then(setSettings);
    load();
    addEventListener("focus", load);
    return () => removeEventListener("focus", load);
  }, []);

  if (settings === undefined) return null;
  if (!settings) return <p>Can't find the <a href={STORE_URL} target="_blank">sealscroll extension</a>, or it needs an update.</p>;

  function change(part: Partial<Sees>) {
    const next = { ...settings!, ...part };
    setSettings(next);
    askExtension({ type: "setSees", sees: next.sees, blacklist: next.blacklist, whitelist: next.whitelist });
  }

  async function changeScroll() {
    await askExtension({ type: settings!.scroll ? "scrollOff" : "scrollOn" });
    setSettings(await askExtension({ type: "getSees" }));
  }

  return (
    <div className="sees">
      <p>
        view <a href={STORE_URL} target="_blank">sealscroll</a> on the chrome web store
      </p>
      <h3>what sealscroll sees</h3>
      {CATEGORIES.map(([name, examples]) => (
        <label key={name}>
          <input
            type="checkbox"
            checked={settings.sees.includes(name)}
            onChange={(e) =>
              change({ sees: e.target.checked ? [...settings.sees, name] : settings.sees.filter((s) => s !== name) })
            }
          />
          {name} <small>{examples}</small>
        </label>
      ))}

      <h3>scroll distance</h3>
      <label>
        <input type="checkbox" checked={settings.scroll} onChange={changeScroll} />
        measure how far I scroll
      </label>
      <small>
        this allows you to see stats like "50.3 km scrolled" for social media and wikipedia! chrome will ask for some
        extra permissions to get this metric.
      </small>

      <SiteList
        title="blacklist"
        about="sealscroll will not see these websites from now on"
        sites={settings.blacklist}
        onChange={(blacklist) => change({ blacklist })}
      />
      <SiteList
        title="whitelist"
        about="websites you want sealscroll to see"
        sites={settings.whitelist}
        onChange={(whitelist) => change({ whitelist })}
      />
    </div>
  );
}

type ListProps = { title: string; about: string; sites: string[]; onChange: (sites: string[]) => void };

function SiteList({ title, about, sites, onChange }: ListProps) {
  const [text, setText] = useState("");
  const [error, setError] = useState("");

  function add() {
    const site = siteName(text);
    if (!site) return setError("that doesn't look like a website");
    if (!sites.includes(site)) onChange([...sites, site]);
    setText("");
    setError("");
  }

  return (
    <>
      <h3>{title}</h3>
      <small>{about}</small>
      <form action={add}>
        <input aria-label={`add to ${title}`} placeholder="example.com" value={text} onChange={(e) => setText(e.target.value)} />
        <button className="button">add</button> <small role="alert">{error}</small>
      </form>
      <ul>
        {sites.map((site) => (
          <li key={site}>
            {site}{" "}
            <button className="link" aria-label={`remove ${site}`} onClick={() => onChange(sites.filter((s) => s !== site))}>
              remove
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

// "https://www.reddit.com/r/seals" -> "reddit.com", or null if it isn't a website.
function siteName(text: string) {
  try {
    const { hostname } = new URL(text.includes("://") ? text.trim() : `https://${text.trim()}`);
    return hostname.includes(".") ? hostname.replace(/^(www|m|mobile)\./, "") : null;
  } catch {
    return null;
  }
}
