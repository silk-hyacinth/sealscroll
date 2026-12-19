// The top right corner, with either the login dropdown or a log out button.
import { useRef, useState } from "react";
import { logIn, logOut, type Account } from "./account.ts";
import { showGoogleButton } from "./google.ts";

export function Login({ account }: { account: Account | null }) {
  const button = useRef<HTMLDivElement>(null);
  const [error, setError] = useState("");

  if (account) return <button className="link" onClick={logOut}>log out</button>;

  async function finish(token: string) {
    if (await logIn(token)) location.href = "/";
    else setError("that didn't work, try again in a bit");
  }

  function opened() {
    setError("");
    showGoogleButton(button.current!, finish).catch(() => {
      setError("couldn't load Google's login. an ad blocker might be stopping it.");
    });
  }

  // The browser opens and closes anything marked "popover" by itself, including when you click outside it.
  return (
    <>
      <button className="link" popoverTarget="login">sign up / log in</button>
      <div id="login" className="box" popover="auto" onToggle={(e) => e.newState === "open" && opened()}>
        <p>log in to add friends!</p>
        <div ref={button} className="google" />
        {error && <p role="alert">{error}</p>}
      </div>
    </>
  );
}
