// Draws the header and the seals on every page, and picks the page from the address.
import { useEffect, useLayoutEffect, useState } from "react";
import { loadAccount, saveAccountLook, type Account } from "./account.ts";
import { loadAccountDays, loadLocalDays, type Days } from "./data.ts";
import { Gear } from "./Gear.tsx";
import { Login } from "./Login.tsx";
import { applyLook, rememberLook, savedLook, type Look } from "./look.ts";
import { PickUsername } from "./PickUsername.tsx";
import { Privacy } from "./Privacy.tsx";
import { Scene } from "./Scene.tsx";
import { Settings } from "./Settings.tsx";
import { themes } from "./themes/index.ts";
import { Tracker } from "./Tracker.tsx";
import { Welcome } from "./Welcome.tsx";

export function App() {
  const [look, setLook] = useState(savedLook);
  const [account, setAccount] = useState<Account | null>(); // undefined while loading, null if logged out
  const [days, setDays] = useState<Days | null>(); // undefined while loading, null if they couldn't be found

  useLayoutEffect(() => applyLook(look), [look]);

  useEffect(() => {
    loadAccount().then((loaded) => {
      setAccount(loaded);
      (loaded ? loadAccountDays() : loadLocalDays()).then(setDays);
      // What the account has wins over this browser. If it has nothing yet, it gets what this browser has.
      if (loaded?.look) {
        setLook(loaded.look);
        rememberLook(loaded.look);
      } else if (loaded?.username) saveAccountLook(savedLook());
    });
  }, []);

  function saveLook(next: Look) {
    setLook(next);
    rememberLook(next);
    if (account?.username) saveAccountLook(next);
  }

  function page() {
    if (location.pathname === "/privacy") return <Privacy />;
    if (account === undefined || days === undefined) return null;
    if (account && !account.username) {
      return (
        <PickUsername
          onSaved={(username) => {
            setAccount({ ...account, username });
            saveAccountLook(look);
          }}
        />
      );
    }
    if (location.pathname === "/settings") {
      return <Settings look={look} previewLook={setLook} saveLook={saveLook} account={account} />;
    }
    if (!days && !account) return <Welcome />;
    if (!days) return <p className="missing">Couldn't load your data. Try refreshing in a bit.</p>;
    return <Tracker days={days} username={account?.username} animal={look.animal} />;
  }

  return (
    <>
      <Scene theme={themes[look.theme] ?? themes.flat} />
      <header className="top">
        <div>
          <h1><a href="/">sealscroll</a></h1>
          <a href="/settings" className="gear" aria-label="settings"><Gear /></a>
        </div>
        {account !== undefined && <Login account={account} />}
      </header>
      {page()}
      <footer><a href="/privacy">privacy</a></footer>
    </>
  );
}
