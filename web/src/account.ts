// Logs people in and out, and loads and saves their account.
import { askExtension } from "./extension.ts";
import type { Look } from "./look.ts";

// What other people see on your page. "shown" lists the categories whose sites they see by name,
// and "showHours" is whether they see the time of day bars.
export type Sharing = { onlyTotal: boolean; shown: string[]; showHours: boolean };

export type Account = {
  email: string;
  username: string | null; // null until they pick one
  look: Look | null; // null until they save one
  public: boolean; // whether anyone can see their page, or only friends
  sharing: Sharing;
};

function send(method: string, path: string, body: object) {
  return fetch(path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    keepalive: true, // lets it finish even if you leave the page right away
  });
}

// Returns null if nobody is logged in, or if the API is down.
export async function loadAccount(): Promise<Account | null> {
  try {
    const session = await (await fetch("/api/auth/get-session")).json();
    if (!session) return null;
    const profile = await (await fetch("/api/profile")).json();
    return {
      email: session.user.email,
      username: profile?.username ?? null,
      look: profile?.theme
        ? { theme: profile.theme, color: profile.color, animal: profile.animal ?? "puffin", drawing: profile.drawing }
        : null,
      public: profile?.public ?? false,
      sharing: {
        onlyTotal: profile?.onlyTotal ?? false,
        shown: profile?.shown ?? ["social media", "games"],
        showHours: profile?.showHours ?? true,
      },
    };
  } catch {
    return null;
  }
}

// Gives the API the token from Google's button. The API checks with Google's public keys that it's real,
// then sets the login cookie. Returns whether that worked.
export async function logIn(token: string): Promise<boolean> {
  try {
    return (await send("POST", "/api/auth/sign-in/social", { provider: "google", idToken: { token } })).ok;
  } catch {
    return false;
  }
}

export async function logOut() {
  await askExtension({ type: "loggedOut" }); // stops the uploads
  await send("POST", "/api/auth/sign-out", {});
  location.href = "/";
}

// Returns { username } if it was saved, or { error } saying what was wrong with it.
export async function saveUsername(username: string): Promise<{ username?: string; error?: string }> {
  try {
    return await (await send("PUT", "/api/profile", { username })).json();
  } catch {
    return { error: "couldn't save that, try again in a bit" };
  }
}

// Saves the theme and animal to the account, so they follow you to other computers and other people can see them.
export function saveAccountLook(look: Look) {
  return send("PUT", "/api/profile/look", look).catch(() => {}); // they're still saved in this browser
}

// Makes your page public, or private again. Returns whether that worked.
export function savePublic(isPublic: boolean) {
  return worked(send("PUT", "/api/profile/public", { public: isPublic }));
}

// Saves what other people see on your page. Returns whether that worked.
export function saveSharing(sharing: Sharing) {
  return worked(send("PUT", "/api/profile/sharing", sharing));
}

async function worked(request: Promise<Response>): Promise<boolean> {
  try {
    return (await request).ok;
  } catch {
    return false;
  }
}

// The three delete buttons in settings. Each returns whether it worked.

export async function deleteLocalHistory(): Promise<boolean> {
  return (await askExtension({ type: "deleteLocal" })) === true;
}

export async function deleteAccountHistory(): Promise<boolean> {
  await askExtension({ type: "deletingAccountHistory" }); // so it doesn't upload the last hour again
  return remove("/api/usage");
}

export async function deleteAccount(): Promise<boolean> {
  await askExtension({ type: "loggedOut" }); // stops the uploads first
  const deleted = await remove("/api/account");
  if (deleted) await logOut(); // clears the cookie and goes to the main page
  return deleted;
}

const remove = (path: string) => worked(fetch(path, { method: "DELETE" }));
