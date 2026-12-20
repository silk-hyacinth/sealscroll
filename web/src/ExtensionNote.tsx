// Shows under the heatmap when this browser doesn't have the extension, or when Chrome is stopping it from uploading.
// Chrome stops it when someone turns off the extension's access to sealscroll.com in Chrome's menus.
import { useEffect, useState } from "react";
import { askExtension, STORE_URL } from "./extension.ts";

export function ExtensionNote({ hasData }: { hasData: boolean }) {
  const [allowed, setAllowed] = useState<boolean | null>(); // undefined while asking, null if there's no extension
  const [refused, setRefused] = useState(false);

  useEffect(() => {
    askExtension({ type: "isAllowed" }).then(setAllowed);
  }, []);

  // Refreshing the page uploads everything that was waiting.
  async function allow() {
    if (await askExtension({ type: "allow" })) location.reload();
    else setRefused(true);
  }

  if (allowed === null) {
    return (
      <p className="extension-note">
        <a href={STORE_URL} target="_blank">download the extension</a>{" "}
        {hasData ? "to track this browser too!" : "to get started!"}
      </p>
    );
  }
  if (allowed !== false) return null;
  return (
    <p className="extension-note" role="alert">
      your history isn't uploading, because chrome isn't letting the extension use {location.host}.{" "}
      {refused
        ? `to fix it, go to chrome://extensions, click "details" on sealscroll, and allow it under "site access".`
        : <button className="button" onClick={allow}>turn it back on</button>}
    </p>
  );
}
