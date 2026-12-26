// Draws the header and the seals on every page, and picks the page from the address.
import { useEffect, useLayoutEffect, useState } from "react";
import { loadAccount, logOut, saveAccountLook, type Account } from "./account.ts";
import { AccountMenu } from "./AccountMenu.tsx";
import { loadAccountUsage, loadLocalUsage, type Usage } from "./data.ts";
import { ExtensionNote } from "./ExtensionNote.tsx";
import { Friends } from "./Friends.tsx";
import { Gear } from "./icons.tsx";
import { Login } from "./Login.tsx";
import { applyLook, rememberLook, savedLook, shareTheme, type Look } from "./look.ts";
import { loadFriends, type Friend } from "./people.ts";
import { PersonPage } from "./PersonPage.tsx";
import { PickUsername } from "./PickUsername.tsx";
import { Privacy } from "./Privacy.tsx";
import { Scene } from "./Scene.tsx";
import { Settings } from "./Settings.tsx";
import { findTheme } from "./themes/index.ts";
import { Tracker } from "./Tracker.tsx";
import { Welcome } from "./Welcome.tsx";

const path = location.pathname.replace(/\/$/, "") || "/"; // "/phyr/" is the same page as "/phyr"

export function App() {
  const [look, setLook] = useState(savedLook);
  const [account, setAccount] = useState<Account | null>(); // undefined while loading, null if logged out
  const [usage, setUsage] = useState<Usage | null>(); // undefined while loading, null if it couldn't be found
  const [friends, setFriends] = useState<Friend[] | null>(); // undefined while loading, null if they couldn't be found

  useLayoutEffect(() => applyLook(look), [look]);

  useEffect(() => {
    loadAccount().then((loaded) => {
      setAccount(loaded);
      if (loaded) reloadFriends();
      (loaded ? loadAccountUsage() : loadLocalUsage()).then(setUsage);
      // What the account has wins over this browser. If it has nothing yet, it gets what this browser has.
      if (loaded?.look) {
        setLook(loaded.look);
        rememberLook(loaded.look);
      } else {
        shareTheme(savedLook());
        if (loaded?.username) saveAccountLook(savedLook());
      }
    });
  }, []);

  function reloadFriends() {
    loadFriends().then(setFriends);
  }

  function saveLook(next: Look) {
    setLook(next);
    rememberLook(next);
    if (account?.username) {
      setAccount({ ...account, look: next });
      saveAccountLook(next);
    }
  }

  function page() {
    if (path === "/privacy") return <Privacy />;
    if (account === undefined) return null;
    if (account && !account.username) {
      return (
        <PickUsername
          onSaved={(username) => {
            setAccount({ ...account, username, look });
            saveAccountLook(look);
          }}
        />
      );
    }
    if (path === "/settings") {
      return <Settings look={look} previewLook={setLook} saveLook={saveLook} account={account} setAccount={setAccount} />;
    }
    if (path === "/friends") {
      if (!account) return <p className="missing">log in to add friends!</p>;
      return friends === undefined ? null : <Friends friends={friends} reload={reloadFriends} />;
    }
    if (path !== "/") {
      return (
        <PersonPage username={path.slice(1)} loggedIn={!!account} showLook={setLook} onFriendsChanged={reloadFriends} />
      );
    }

    if (usage === undefined) return null;
    if (!usage && !account) return <Welcome />;
    if (!usage) return <p className="missing">Couldn't load your data. Try refreshing in a bit.</p>;
    return (
      <Tracker
        days={usage.days}
        hours={usage.hours}
        username={account?.username}
        look={look}
        note={account ? <FullStatsNote username={account.username!} /> : <p>log in to save data and add friends!</p>}
      >
        {account && <ExtensionNote hasData={Object.keys(usage.days).length > 0} />}
      </Tracker>
    );
  }

  function corner() {
    if (account === undefined) return null;
    if (!account) return <Login />;
    if (!account.username) return <button className="link" onClick={logOut}>log out</button>;
    const requests = friends?.filter((f) => f.status === "received").length ?? 0;
    return <AccountMenu username={account.username} requests={requests} />;
  }

  return (
    <>
      <Scene theme={findTheme(look.theme)} />
      <header className="top">
        <div>
          <h1><a href="/">sealscroll</a></h1>
          <a href="/settings" className="gear" aria-label="settings"><Gear /></a>
        </div>
        {corner()}
      </header>
      {page()}
      <footer>
        <a href="https://github.com/silk-hyacinth/sealscroll" target="_blank">github</a>
        <a href="/privacy">privacy</a>
      </footer>
    </>
  );
}

// Under your username on the main page, because only you see everything there.
function FullStatsNote({ username }: { username: string }) {
  return (
    <p>
      these are your full stats. view your <a href={`/${username}`}>sealscroll profile</a> that your friends see,
      or <a href="/settings#account">change what stats friends can see</a>
    </p>
  );
}
