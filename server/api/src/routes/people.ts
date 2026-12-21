// Sends back the page at sealscroll.com/username, with only what the person looking is allowed to see.
import { Hono } from "hono";
import { findLogin } from "../auth.ts";
import { sql } from "../db.ts";
import { hideSites, loadUsage } from "../history.ts";
import { friendStatus } from "./friends.ts";

export const people = new Hono();

// Works without a login too, because anyone can open a public page.
people.get("/:username", async (c) => {
  const [person] = await sql`
    select user_id, username, theme, color, animal, drawing, public, only_total, shown, show_hours
    from profile
    where username = ${c.req.param("username").toLowerCase()}
  `;
  if (!person) return c.json({ error: "nobody has that username" }, 404);

  const me = await findLogin(c);
  const status = !me ? "none" : me === person.user_id ? "you" : await friendStatus(me, person.user_id);

  const { username, theme, color, animal, drawing } = person;
  const allowed = person.public || status === "friends" || status === "you" || (me && (await isAdmin(me)));
  if (!allowed) return c.json({ username, status, days: null });

  // Everyone who's allowed sees the same thing, including you on your own page.
  const onlyTotal = person.only_total;
  const { days, hours } = hideSites(await loadUsage(person.user_id), { onlyTotal, shown: person.shown });
  // Leaving hours out takes the time of day bars off their page.
  const shared = { username, status, theme, color, animal, drawing, onlyTotal, days };
  return c.json(person.show_hours ? { ...shared, hours } : shared);
});

async function isAdmin(userId: string) {
  const [row] = await sql`select admin from profile where user_id = ${userId}`;
  return row?.admin === true;
}
