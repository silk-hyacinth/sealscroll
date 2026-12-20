// Sends, accepts and removes friend requests for the logged-in person.
import { Hono } from "hono";
import { requireUser } from "../auth.ts";
import { sql } from "../db.ts";

export const friends = new Hono<{ Variables: { userId: string } }>();

friends.use(requireUser);

// How two people are connected: "friends", "sent" (I asked them), "received" (they asked me) or "none".
export async function friendStatus(me: string, them: string) {
  const [row] = await sql`
    select from_user, accepted from friendship
    where (from_user = ${me} and to_user = ${them}) or (from_user = ${them} and to_user = ${me})
  `;
  if (!row) return "none";
  if (row.accepted) return "friends";
  return row.from_user === me ? "sent" : "received";
}

async function findUser(username: string): Promise<string | undefined> {
  const [row] = await sql`select user_id from profile where username = ${username.toLowerCase()}`;
  return row?.user_id;
}

// Everyone you're connected to, like [{ username, animal, drawing, status }].
friends.get("/", async (c) => {
  const me = c.get("userId");
  const rows = await sql`
    select username, animal, drawing,
           case when accepted then 'friends' when from_user = ${me} then 'sent' else 'received' end as status
    from friendship
    join profile on user_id = case when from_user = ${me} then to_user else from_user end
    where from_user = ${me} or to_user = ${me}
    order by username
  `;
  return c.json(rows);
});

// Sends a request. If they already sent you one, this accepts it instead.
friends.put("/:username", async (c) => {
  const me = c.get("userId");
  const them = await findUser(c.req.param("username"));
  if (!them) return c.json({ error: "nobody has that username" }, 404);
  if (them === me) return c.json({ error: "that's you!" }, 400);

  const accepted = await sql`update friendship set accepted = true where from_user = ${them} and to_user = ${me}`;
  if (!accepted.count) {
    await sql`insert into friendship (from_user, to_user) values (${me}, ${them}) on conflict do nothing`;
  }
  return c.json({ status: await friendStatus(me, them) });
});

// Unfriends someone, declines their request or cancels yours. All three just delete the row.
friends.delete("/:username", async (c) => {
  const me = c.get("userId");
  const them = await findUser(c.req.param("username"));
  if (!them) return c.json({ error: "nobody has that username" }, 404);

  await sql`
    delete from friendship
    where (from_user = ${me} and to_user = ${them}) or (from_user = ${them} and to_user = ${me})
  `;
  return c.json({ status: "none" });
});
