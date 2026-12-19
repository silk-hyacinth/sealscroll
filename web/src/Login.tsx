// The top right corner, with either the login dropdown or a log out button.
import { logIn, logOut, type Account } from "./account.ts";

export function Login({ account }: { account: Account | null }) {
  if (account) return <button className="link" onClick={logOut}>log out</button>;

  // The browser opens and closes anything marked "popover" by itself, including when you click outside it.
  return (
    <>
      <button className="link" popoverTarget="login">sign up / log in</button>
      <div id="login" className="box" popover="auto">
        <p>log in to add friends!</p>
        <button className="button" onClick={logIn}>continue with Google</button>
      </div>
    </>
  );
}
