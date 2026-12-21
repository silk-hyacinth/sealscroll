// The "what can friends see?" part of the account settings.
import { useEffect, useState } from "react";
import type { Account, Sharing as Shared } from "./account.ts";
import { CATEGORIES } from "./categories.ts";
import { askExtension } from "./extension.ts";

type Props = { account: Account; onChange: (sharing: Shared) => void };

export function Sharing({ account, onChange }: Props) {
  const { sharing } = account;
  const { onlyTotal, shown } = sharing;
  const [tracked, setTracked] = useState<string[]>(); // stays undefined if the extension isn't in this browser

  useEffect(() => {
    askExtension({ type: "getSees" }).then((settings) => setTracked(settings?.sees));
  }, []);

  function tick(name: string, on: boolean) {
    onChange({ ...sharing, shown: on ? [...shown, name] : shown.filter((s) => s !== name) });
  }

  return (
    <div className="sees sharing">
      <h3>what can friends see?</h3>
      <p>visit <a href={`/${account.username}`}>{location.host}/{account.username}</a> to preview your profile</p>

      <label>
        <input type="radio" name="sharing" checked={onlyTotal} onChange={() => onChange({ ...sharing, onlyTotal: true })} />
        only my grand total
      </label>
      <label>
        <input type="radio" name="sharing" checked={!onlyTotal} onChange={() => onChange({ ...sharing, onlyTotal: false })} />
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

      <label className="show-hours">
        <input
          type="checkbox"
          checked={sharing.showHours}
          onChange={(e) => onChange({ ...sharing, showHours: e.target.checked })}
        />
        share time-of-day data with friends
      </label>
      <small>the bar chart of which hours of the day you doomscroll at</small>
    </div>
  );
}
