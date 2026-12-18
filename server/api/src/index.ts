import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { sql } from "./db.ts";

const app = new Hono();

app.get("/api/health", async (c) => {
  const [row] = await sql`select count(*)::int as rows from usage`;
  return c.json({ ok: true, usageRows: row.rows });
});

serve({ fetch: app.fetch, port: 3000 }, (info) => {
  console.log(`API listening on port ${info.port}`);
});