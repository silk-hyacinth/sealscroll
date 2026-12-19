// Asks for a username the first time someone logs in.
import { useState } from "react";
import { saveUsername } from "./account.ts";

export function PickUsername({ onSaved }: { onSaved: (username: string) => void }) {
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");

  async function save() {
    const reply = await saveUsername(username);
    if (reply.username) onSaved(reply.username);
    else setError(reply.error ?? "couldn't save that, try again in a bit");
  }

  return (
    <form className="page pick" action={save}>
      <label htmlFor="username">pick a username</label>
      <div>
        <input
          id="username"
          value={username}
          onChange={(e) => setUsername(e.target.value.toLowerCase())}
          maxLength={20}
          autoComplete="off"
          spellCheck={false}
          autoFocus
        />
        <button className="button">save</button>
      </div>
      <p role="alert">{error}</p>
    </form>
  );
}
