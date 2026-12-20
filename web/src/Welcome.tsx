// What people see when they don't have the extension and aren't logged in.
import { STORE_URL } from "./extension.ts";

export function Welcome() {
  return (
    <main className="welcome">
      <p className="big">Install the <a href={STORE_URL} target="_blank">sealscroll extension</a> to get started!</p>
      <p>
        or <button className="link" popoverTarget="login">log in</button> to save and share your scroll history with your friends, or check out the
        dev's public sealscroll at <a href="/phyr">sealscroll.com/phyr</a>
      </p>
    </main>
  );
}
