// Asks the API about other people: their pages, your friends and friend requests.
import type { AnimalLook } from "./Animal.tsx";
import type { Days, Hours } from "./data.ts";
import type { Look } from "./look.ts";

// "sent" means you asked them, and "received" means they asked you.
export type Status = "you" | "friends" | "sent" | "received" | "none";

export type Friend = AnimalLook & { username: string; status: Status };

export type Person = {
  username: string;
  status: Status;
  look: Look | null;
  days: Days | null; // null if you aren't allowed to see it
  hours?: Hours; // left out if they don't share their time of day
  onlyTotal?: boolean; // whether every day is just one number
};

// Returns null if it couldn't be loaded.
export async function loadFriends(): Promise<Friend[] | null> {
  try {
    const res = await fetch("/api/friends");
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

// Returns "nobody" if no one has that username, or null if it couldn't be loaded.
export async function loadPerson(username: string): Promise<Person | "nobody" | null> {
  try {
    const res = await fetch(`/api/people/${encodeURIComponent(username)}`);
    if (res.status === 404) return "nobody";
    if (!res.ok) return null;
    const { theme, color, animal, drawing, ...person } = await res.json();
    return { ...person, look: theme ? { theme, color, animal, drawing } : null };
  } catch {
    return null;
  }
}

// Sends a request, or accepts theirs. Returns the new { status }, or { error } saying what went wrong.
export const addFriend = (username: string) => change("PUT", username);

// Unfriends them, declines their request or cancels yours.
export const removeFriend = (username: string) => change("DELETE", username);

async function change(method: string, username: string): Promise<{ status?: Status; error?: string }> {
  try {
    return await (await fetch(`/api/friends/${encodeURIComponent(username)}`, { method })).json();
  } catch {
    return { error: "that didn't work, try again in a bit" };
  }
}
