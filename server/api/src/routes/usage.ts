// Saves and sends back how much time people spent on each site.
import { Hono } from "hono";
import { z } from "zod";
import { sql } from "../db.ts";
import { requireUser } from "../auth.ts";

export const usage = new Hono<{ Variables: { userId: string } }>();

usage.use(requireUser); // every route below needs a login

// format of valid upload
const Day = z.iso.date(); // "2026-12-18"
const Upload = z.object({
  deviceId: z.string().min(1).max(100),
  rows: z
    .array(
      z
        .object({
          day: Day,
          hour: z.number().int().min(-1).max(23), // -1 is a whole day, from before the extension saved hours
          domain: z.string().min(1).max(253),
          seconds: z.number().int().min(0).max(86_400),
          scrollPx: z.number().int().min(0).max(1_000_000_000),
          backgroundSeconds: z.number().int().min(0).max(86_400),
        })
        .refine((r) => r.hour === -1 || (r.seconds <= 7200 && r.backgroundSeconds <= 7200), "too long for one hour"),
    )
    .min(1)
    .max(5000),
});

// Save: the extension sends its totals here.
usage.post("/", async (c) => {
  const body = await c.req.json().catch(() => null);
  const upload = Upload.safeParse(body);
  if (!upload.success) {
    return c.json({ error: "invalid upload", details: upload.error.issues }, 400);
  }

  const { deviceId, rows } = upload.data;
  const values = rows.map((r) => ({
    user_id: c.get("userId"),
    device_id: deviceId,
    day: r.day,
    hour: r.hour,
    domain: r.domain,
    seconds: r.seconds,
    scroll_px: r.scrollPx,
    background_seconds: r.backgroundSeconds,
  }));

  await sql`
    insert into usage ${sql(values)}
    on conflict (user_id, device_id, day, hour, domain)
    do update set seconds = excluded.seconds,
                  scroll_px = excluded.scroll_px,
                  background_seconds = excluded.background_seconds,
                  updated_at = now()
  `;
  return c.json({ saved: rows.length });
});

// Read: everything, added up across your devices, like { "2026-12-18": { "reddit.com": { time, scroll, background } } }.
usage.get("/", async (c) => {
  const rows = await sql`
    select day::text, domain, sum(seconds)::int as time, sum(scroll_px)::float8 as scroll,
           sum(background_seconds)::int as background
    from usage
    where user_id = ${c.get("userId")}
    group by day, domain
  `;

  const days: Record<string, Record<string, object>> = {};
  for (const { day, domain, ...totals } of rows) (days[day] ??= {})[domain] = totals;
  return c.json(days);
});

// Delete: all of your history, from every computer.
usage.delete("/", async (c) => {
  const deleted = await sql`delete from usage where user_id = ${c.get("userId")}`;
  return c.json({ deleted: deleted.count });
});
