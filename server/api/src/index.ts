// Starts the API and connects each address to the file that handles it.
import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { auth, setUpAuthTables } from "./auth.ts";
import { sql } from "./db.ts";
import { account } from "./routes/account.ts";
import { friends } from "./routes/friends.ts";
import { people } from "./routes/people.ts";
import { profile } from "./routes/profile.ts";
import { usage } from "./routes/usage.ts";
import { setUpTables } from "./tables.ts";

await setUpAuthTables();
await setUpTables(); // has to come second, because profile points at the user table

const app = new Hono();

app.get("/api/health", async (c) => {
  const [row] = await sql`select count(*)::int as rows from usage`;
  return c.json({ ok: true, usageRows: row.rows });
});

app.all("/api/auth/*", (c) => auth.handler(c.req.raw));
app.route("/api/account", account);
app.route("/api/friends", friends);
app.route("/api/people", people);
app.route("/api/profile", profile);
app.route("/api/usage", usage);

serve({ fetch: app.fetch, port: 3000 }, (info) => {
  console.log(`API listening on port ${info.port}`);
});