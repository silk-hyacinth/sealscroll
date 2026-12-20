// The top right corner when you're logged out, with the login dropdown.
import { useRef, useState } from "react";
import { logIn } from "./account.ts";
import { showGoogleButton } from "./google.ts";

export function Login() {
  const button = useRef<HTMLDivElement>(null);
  const [error, setError] = useState("");

  async function finish(token: string) {
    if (await logIn(token)) location.reload(); // so you stay on the same page, like the person you're about to add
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
