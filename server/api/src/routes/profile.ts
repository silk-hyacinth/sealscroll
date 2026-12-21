// Reads and saves the logged-in person's profile, which is their username, how their page looks and who can see it.
import { Hono } from "hono";
import { z } from "zod";
import { requireUser } from "../auth.ts";
import { sql } from "../db.ts";
import { CATEGORIES } from "../history.ts";

export const profile = new Hono<{ Variables: { userId: string } }>();

profile.use(requireUser);

// Profiles are at sealscroll.com/username, so nobody can take the name of a page, or of one we might add later.
const PAGES = [
  "settings", "privacy", "api", "assets", "login", "logout", "account", "friends", "admin", "about", "help",
  "leaderboard", "stats", "groups", "explore", "search", "download", "support", "terms", "blog", "shop", "home",
  "user", "users", "profile", "seal", "sealscroll",
];

const Username = z.object({
  username: z.string().toLowerCase().regex(/^[a-z0-9_]{3,20}$/),
});
const Public = z.object({ public: z.boolean() });
const Sharing = z.object({
  onlyTotal: z.boolean(),
  shown: z.array(z.enum(CATEGORIES)).max(CATEGORIES.length),
  showHours: z.boolean().optional(), // left out by pages from before it existed, which keeps what was saved
});
const Look = z.object({
  theme: z.string().regex(/^[a-z ]{1,30}$/),
  color: z.string().regex(/^#[0-9a-f]{6}$/),
  animal: z.string().regex(/^[a-z ]{1,30}$/), // "custom" means their drawing
  drawing: z.string().regex(/^[a-z0-7.]{1008}(#[0-9a-f]{6}){0,8}$/).nullish(), // two frames of 28 x 18 squares and up to 8 picked colors, see tables.ts
});

// Sends back { username, theme, color, animal, drawing, public, onlyTotal, shown, showHours }, or null if they haven't picked a username yet.
profile.get("/", async (c) => {
  const [row] = await sql`
    select username, theme, color, animal, drawing, public, only_total as "onlyTotal", shown, show_hours as "showHours"
    from profile where user_id = ${c.get("userId")}
  `;
  return c.json(row ?? null);
});

// Saves their username, replacing the old one if they had one.
profile.put("/", async (c) => {
  const body = Username.safeParse(await c.req.json().catch(() => null));
  if (!body.success) {
    return c.json({ error: "use 3 to 20 letters, numbers or underscores" }, 400);
  }

  const { username } = body.data;
  if (PAGES.includes(username)) return c.json({ error: "that username is taken" }, 409);
  try {
    await sql`
      insert into profile (user_id, username) values (${c.get("userId")}, ${username})
      on conflict (user_id) do update set username = excluded.username
    `;
  } catch (err: any) {
    // Postgres uses code 23505 when a "unique" column already has that value.
    if (err.code === "23505") return c.json({ error: "that username is taken" }, 409);
    throw err;
  }
  return c.json({ username });
});

// Makes their page public, or private again.
profile.put("/public", async (c) => {
  const body = Public.safeParse(await c.req.json().catch(() => null));
  if (!body.success) return c.json({ error: "that has to be true or false" }, 400);

  const saved = await sql`update profile set public = ${body.data.public} where user_id = ${c.get("userId")}`;
  if (!saved.count) return c.json({ error: "pick a username first" }, 409);
  return c.json(body.data);
});

// Saves what other people see on their page.
profile.put("/sharing", async (c) => {
  const body = Sharing.safeParse(await c.req.json().catch(() => null));
  if (!body.success) return c.json({ error: "that isn't something you can share" }, 400);

  const { onlyTotal, shown, showHours } = body.data;
  const saved = await sql`
    update profile set only_total = ${onlyTotal}, shown = ${shown}, show_hours = coalesce(${showHours ?? null}, show_hours)
    where user_id = ${c.get("userId")}
  `;
  if (!saved.count) return c.json({ error: "pick a username first" }, 409);
  return c.json(body.data);
});

// Saves how their page looks. They need a username first, because that's what creates the profile.
// Without a new drawing, the old one is kept, so they can switch animals and come back to it.
profile.put("/look", async (c) => {
  const body = Look.safeParse(await c.req.json().catch(() => null));
  if (!body.success) return c.json({ error: "that isn't a valid look" }, 400);

  const { theme, color, animal, drawing = null } = body.data;
  const saved = await sql`
    update profile set theme = ${theme}, color = ${color}, animal = ${animal},
                       drawing = coalesce(${drawing}, drawing)
    where user_id = ${c.get("userId")}
  `;
  if (!saved.count) return c.json({ error: "pick a username first" }, 409);
  return c.json(body.data);
});
