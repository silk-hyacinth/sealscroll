// Deletes the logged-in person's whole account.
import { Hono } from "hono";
import { requireUser } from "../auth.ts";
import { sql } from "../db.ts";

export const account = new Hono<{ Variables: { userId: string } }>();

account.use(requireUser);

// Every other table points at "user" with "on delete cascade", so their Google info, logins,
// profile and history are all deleted along with it.
account.delete("/", async (c) => {
  await sql`delete from "user" where id = ${c.get("userId")}`;
  return c.json({ deleted: true });
});
