// The top right corner when you're logged in. Clicking your animal opens a menu.
import { logOut } from "./account.ts";
import { Animal } from "./Animal.tsx";

type Props = { username: string; animal: string; requests: number };

export function AccountMenu({ username, animal, requests }: Props) {
  // The browser opens and closes anything marked "popover" by itself, including when you click outside it.
  return (
    <>
      <button className="me" popoverTarget="menu" aria-label={requests ? `menu, ${requests} friend requests` : "menu"}>
        {requests > 0 && <b className="count">{requests}</b>}
        <Animal name={animal} scale={2} />
      </button>
      <nav id="menu" className="box" popover="auto">
        <a href={`/${username}`}>my page</a>
        <a href="/friends">friends {requests > 0 && <b className="count">{requests}</b>}</a>
        <button className="link" onClick={logOut}>log out</button>
      </nav>
    </>
  );
}
