// The friends page, for sending requests, answering them and seeing who your friends are.
import { useState, type ReactNode } from "react";
import { Animal } from "./Animal.tsx";
import { addFriend, removeFriend, type Friend } from "./people.ts";

// The list is loaded in App.tsx, because the menu needs it too. "reload" gets it again after a change.
type Props = { friends: Friend[] | null; reload: () => void };

export function Friends({ friends, reload }: Props) {
  const [username, setUsername] = useState("");
  const [message, setMessage] = useState("");
  const [unfriending, setUnfriending] = useState(""); // whose unfriend button was clicked once

  if (!friends) return <p className="missing">Couldn't load your friends. Try refreshing in a bit.</p>;

  async function add(name: string) {
    const { status, error } = await addFriend(name);
    setMessage(error ?? (status === "friends" ? `you and ${name} are friends!` : `friend request sent to ${name}`));
    if (!error) setUsername("");
    reload();
  }

  async function remove(name: string) {
    setMessage((await removeFriend(name)).error ?? "");
    setUnfriending("");
    reload();
  }

  const having = (status: string) => friends.filter((f) => f.status === status);
  const [received, sent, mine] = [having("received"), having("sent"), having("friends")];

  return (
    <main className="page fills scrolls friends">
      <h2>friends</h2>
      <form action={() => add(username.trim())}>
        <label htmlFor="friend">add a friend</label>
        <input
          id="friend"
          placeholder="username"
          value={username}
          onChange={(e) => setUsername(e.target.value.toLowerCase())}
          maxLength={20}
          autoComplete="off"
          spellCheck={false}
          required
        />
        <button className="button">send request</button>
      </form>
      <p role="status">{message}</p>

      {received.length > 0 && (
        <>
          <h3>friend requests</h3>
          <ul>
            {received.map((f) => (
              <Row key={f.username} friend={f}>
                <button className="button" onClick={() => add(f.username)}>accept</button>
                <button className="link" onClick={() => remove(f.username)}>decline</button>
              </Row>
            ))}
          </ul>
        </>
      )}

      {sent.length > 0 && (
        <>
          <h3>waiting for an answer</h3>
          <ul>
            {sent.map((f) => (
              <Row key={f.username} friend={f}>
                <button className="link" onClick={() => remove(f.username)}>cancel</button>
              </Row>
            ))}
          </ul>
        </>
      )}

      <h3>your friends</h3>
      {mine.length === 0 && <p>no friends yet. send someone a request!</p>}
      <ul>
        {mine.map((f) => (
          <Row key={f.username} friend={f}>
            {unfriending === f.username ? (
              <>
                are you sure? <button className="button" onClick={() => remove(f.username)}>unfriend</button>
                <button className="link" onClick={() => setUnfriending("")}>cancel</button>
              </>
            ) : (
              <button className="link" onClick={() => setUnfriending(f.username)}>unfriend</button>
            )}
          </Row>
        ))}
      </ul>
    </main>
  );
}

// One person in a list, with the buttons for them on the right.
function Row({ friend, children }: { friend: Friend; children: ReactNode }) {
  return (
    <li>
      <span className="picture"><Animal name={friend.animal ?? "puffin"} scale={1} /></span>
      <a href={`/${friend.username}`}>{friend.username}</a>
      <span className="actions">{children}</span>
    </li>
  );
}
