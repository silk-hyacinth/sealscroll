import { Hono } from "hono";
import { z } from "zod";
import { sql } from "../db.ts";
import { requireUser } from "../auth.ts";

export const usage = new Hono<{ Variables: { userId: string } }>();

usage.use(requireUser); // every route below needs a login

// TEMPORARY: everyone is "me" until we add login in step 5.
const USER_ID = "me";

// format of valid upload
const Day = z.iso.date(); // "2026-12-18"
const Upload = z.object({
  deviceId: z.string().min(1).max(100),
  rows: z
    .array(
      z.object({
        day: Day,
        hour: z.number().int().min(0).max(23),
        domain: z.string().min(1).max(253),
        seconds: z.number().int().min(0).max(7200),
        scrollPx: z.number().int().min(0).max(1_000_000_000),
        backgroundSeconds: z.number().int().min(0).max(7200),
      }),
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

// Read: total per day for the past year (for the heatmap).
usage.get("/", async (c) => {
  const days = await sql`
    select day::text, sum(seconds)::int as seconds, sum(scroll_px)::float8 as "scrollPx",
           sum(background_seconds)::int as "backgroundSeconds"
    from usage
    where user_id = ${c.get("userId")} and day > current_date - 366
    group by day
    order by day
  `;
  return c.json(days);
});

// Read: each site on one day, most time first.
usage.get("/:day", async (c) => {
  const day = Day.safeParse(c.req.param("day"));
  if (!day.success) return c.json({ error: "day must look like 2026-12-18" }, 400);

  const sites = await sql`
    select domain, sum(seconds)::int as seconds, sum(scroll_px)::float8 as "scrollPx",
           sum(background_seconds)::int as "backgroundSeconds"
    from usage
    where user_id = ${c.get("userId")} and day = ${day.data}
    group by domain
    order by seconds desc, "backgroundSeconds" desc
  `;
  return c.json(sites);
});