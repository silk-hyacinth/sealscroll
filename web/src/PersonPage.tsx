// Someone's page at sealscroll.com/username. The API decides what you're allowed to see on it.
import { useEffect, useState } from "react";
import type { Look } from "./look.ts";
import { addFriend, loadPerson, type Person, type Status } from "./people.ts";
import { PixelArt } from "./PixelArt.tsx";
import { COLORS, HEAD_A } from "./sprites.ts";
import { Tracker } from "./Tracker.tsx";

type Props = {
  username: string;
  loggedIn: boolean;
  showLook: (look: Look) => void; // changes the theme to theirs while you're on their page
  onFriendsChanged: () => void;
};

export function PersonPage({ username, loggedIn, showLook, onFriendsChanged }: Props) {
  const [person, setPerson] = useState<Person | "nobody" | null>(); // undefined while loading, null if it failed

  async function load() {
    const loaded = await loadPerson(username);
    setPerson(loaded);
    if (loaded && loaded !== "nobody" && loaded.look) showLook(loaded.look);
  }

  useEffect(() => {
    load();
  }, []);

  async function add() {
    await addFriend(username);
    onFriendsChanged();
    load(); // if that made you friends, now you can see their page
  }

  if (person === undefined) return null;
  if (person === null) return <p className="missing">Couldn't load this page. Try refreshing in a bit.</p>;
  if (person === "nobody") return <p className="missing">no seal here. nobody has this username.</p>;

  const button = <FriendButton status={person.status} loggedIn={loggedIn} onAdd={add} />;

  if (!person.days) {
    return (
      <main className="mystery">
        <PixelArt rows={HEAD_A} colors={COLORS} scale={6} />
        <h2>mysterious seal</h2>
        <p>only {person.username}'s friends can see this page</p>
        {button}
      </main>
    );
  }
  const look = person.look ?? { animal: null, drawing: null };
  return (
    <Tracker
      days={person.days}
      hours={person.hours}
      username={person.username}
      look={look}
      note={button}
      onlyTotal={person.onlyTotal}
    />
  );
}

// What's between you and them, or a button to add them.
function FriendButton({ status, loggedIn, onAdd }: { status: Status; loggedIn: boolean; onAdd: () => void }) {
  if (!loggedIn) return <p><button className="link" popoverTarget="login">log in</button> to add them as a friend</p>;
  if (status === "you") {
    return (
      <p>
        this is your public profile. see your <a href="/">full stats</a> or{" "}
        <a href="/settings#account">change who can see it</a>
      </p>
    );
  }
  if (status === "friends") return <p>you're friends!</p>;
  if (status === "sent") return <p>friend request sent</p>;
  return (
    <p>
      <button className="button" onClick={onAdd}>
        {status === "received" ? "accept their friend request" : "add friend"}
      </button>
    </p>
  );
}
