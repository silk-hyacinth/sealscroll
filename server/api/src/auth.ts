import { betterAuth } from "better-auth";
import { getMigrations } from "better-auth/db/migration";
import type { Context } from "hono";
import { defineMiddleware } from "hono/handler";
import { Pool } from "pg";

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: new Pool({
    host: "db",
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    database: process.env.POSTGRES_DB,
  }),
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
  },
  // Better Auth would save the IP address and browser of every login. Nothing here uses them, so they're left out.
  databaseHooks: {
    session: {
      create: { before: async (session) => ({ data: { ...session, ipAddress: null, userAgent: null } }) },
    },
  },
});

// create the login tables (user, session, account, verification) if they're missing.
export async function setUpAuthTables() {
  const { runMigrations } = await getMigrations(auth.options);
  await runMigrations();
}

// The ID of whoever is logged in, or undefined if nobody is.
export async function findLogin(c: Context): Promise<string | undefined> {
  const { response: session, headers } = await auth.api.getSession({
    headers: c.req.raw.headers,
    returnHeaders: true,
  });
  // Better Auth renews the login cookie now and then, so people who use the app stay logged in.
  for (const cookie of headers.getSetCookie()) c.header("Set-Cookie", cookie, { append: true });
  return session?.user.id;
}

// put in front of any route that needs a logged-in user.
export const requireUser = defineMiddleware<{ Variables: { userId: string } }>(async (c, next) => {
  const userId = await findLogin(c);
  if (!userId) return c.json({ error: "not logged in" }, 401);
  c.set("userId", userId);
  await next();
});