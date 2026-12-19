// Shows under the heatmap if Chrome is stopping the extension from uploading, with a button to allow it again.
// That happens when someone turns off the extension's access to sealscroll.com in Chrome's menus.
import { useEffect, useState } from "react";
import { askExtension } from "./extension.ts";

export function UploadWarning() {
  const [blocked, setBlocked] = useState(false);
  const [refused, setRefused] = useState(false);

  useEffect(() => {
    askExtension({ type: "isAllowed" }).then((allowed) => setBlocked(allowed === false));
  }, []);

  // Refreshing the page uploads everything that was waiting.
  async function allow() {
    if (await askExtension({ type: "allow" })) location.reload();
    else setRefused(true);
  }

  if (!blocked) return null;
  return (
    <p className="warning" role="alert">
      your history isn't uploading, because chrome isn't letting the extension use {location.host}.{" "}
      {refused
        ? `to fix it, go to chrome://extensions, click "details" on sealscroll, and allow it under "site access".`
        : <button className="button" onClick={allow}>turn it back on</button>}
    </p>
  );
}
