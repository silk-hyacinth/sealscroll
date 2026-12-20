// The "what can friends see?" part of the account settings.
import { useEffect, useState } from "react";
import type { Account, Sharing as Shared } from "./account.ts";
import { CATEGORIES } from "./categories.ts";
import { askExtension } from "./extension.ts";

type Props = { account: Account; onChange: (sharing: Shared) => void };

export function Sharing({ account, onChange }: Props) {
  const { onlyTotal, shown } = account.sharing;
  const [tracked, setTracked] = useState<string[]>(); // stays undefined if the extension isn't in this browser

  useEffect(() => {
    askExtension({ type: "getSees" }).then((settings) => setTracked(settings?.sees));
  }, []);

  function tick(name: string, on: boolean) {
    onChange({ onlyTotal, shown: on ? [...shown, name] : shown.filter((s) => s !== name) });
  }

  return (
    <div className="sees sharing">
      <h3>what can friends see?</h3>
      <p>visit <a href={`/${account.username}`}>{location.host}/{account.username}</a> to preview your profile</p>

      <label>
        <input type="radio" name="sharing" checked={onlyTotal} onChange={() => onChange({ onlyTotal: true, shown })} />
        only my grand total
      </label>
      <label>
        <input type="radio" name="sharing" checked={!onlyTotal} onChange={() => onChange({ onlyTotal: false, shown })} />
        a total for each category, and the names of sites in:
      </label>

      <fieldset disabled={onlyTotal} aria-label="show the names of sites in">
        {CATEGORIES.map(([name, examples]) => {
          const untracked = tracked && !tracked.includes(name);
          return (
            <label key={name} className={untracked ? "untracked" : ""}>
              <input type="checkbox" checked={shown.includes(name)} onChange={(e) => tick(name, e.target.checked)} />
              {name}{" "}
              <small>
                {untracked ? `your sealscroll does not track ${name === "other" ? "other sites" : name}` : examples}
              </small>
            </label>
          );
        })}
      </fieldset>
    </div>
  );
}
