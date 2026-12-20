// Sends back the page at sealscroll.com/username, with only what the person looking is allowed to see.
import { Hono } from "hono";
import { findLogin } from "../auth.ts";
import { sql } from "../db.ts";
import { hideSites, loadDays, SEEN_BY_EVERYONE, SEEN_BY_FRIENDS } from "../history.ts";
import { friendStatus } from "./friends.ts";

export const people = new Hono();

// Works without a login too, because anyone can open a public page.
people.get("/:username", async (c) => {
  const [person] = await sql`
    select user_id, username, theme, color, animal, public from profile
    where username = ${c.req.param("username").toLowerCase()}
  `;
  if (!person) return c.json({ error: "nobody has that username" }, 404);

  const me = await findLogin(c);
  const status = !me ? "none" : me === person.user_id ? "you" : await friendStatus(me, person.user_id);

  // Your own page shows you what your friends see, so you can check what you're sharing.
  const isFriend = status === "friends" || status === "you";
  const { username, theme, color, animal } = person;
  if (!isFriend && !person.public) return c.json({ username, status, days: null });

  const days = hideSites(await loadDays(person.user_id), isFriend ? SEEN_BY_FRIENDS : SEEN_BY_EVERYONE);
  return c.json({ username, status, theme, color, animal, days });
});
