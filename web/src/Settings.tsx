// The settings page, with a list of sections on the left and the open one on the right.
// To add a section, add its name to SECTIONS and a line for it below.
import { useState } from "react";
import type { Account } from "./account.ts";
import { AccountSettings } from "./AccountSettings.tsx";
import { Customization } from "./Customization.tsx";
import { ExtensionSettings } from "./ExtensionSettings.tsx";
import { LocalData } from "./LocalData.tsx";
import type { Look } from "./look.ts";

const SECTIONS = ["customization", "extension", "account", "local data"];

type Props = {
  look: Look;
  previewLook: (look: Look) => void;
  saveLook: (look: Look) => void;
  account: Account | null;
  setAccount: (account: Account) => void;
};

export function Settings({ look, previewLook, saveLook, account, setAccount }: Props) {
  // An address like /settings#extension opens that section.
  const [open, setOpen] = useState(SECTIONS.find((name) => `#${name}` === location.hash) ?? SECTIONS[0]);

  return (
    <main className="page settings">
      <h2>settings</h2>
      <nav>
        {SECTIONS.map((name) => (
          <button key={name} className="link" aria-pressed={name === open} onClick={() => setOpen(name)}>{name}</button>
        ))}
      </nav>
      <section key={open} className="scrolls">
        {open === "customization" && <Customization look={look} previewLook={previewLook} saveLook={saveLook} />}
        {open === "extension" && <ExtensionSettings />}
        {open === "account" && <AccountSettings account={account} setAccount={setAccount} />}
        {open === "local data" && <LocalData />}
      </section>
    </main>
  );
}
