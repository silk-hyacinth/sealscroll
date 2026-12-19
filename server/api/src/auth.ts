import { betterAuth } from "better-auth";
import { getMigrations } from "better-auth/db/migration";
import { defineMiddleware  } from "hono/handler";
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

// put in front of any route that needs a logged-in user.
export const requireUser = defineMiddleware<{ Variables: { userId: string } }>(async (c, next) => {
  const { response: session, headers } = await auth.api.getSession({
    headers: c.req.raw.headers,
    returnHeaders: true,
  });
  if (!session) return c.json({ error: "not logged in" }, 401);
  // Better Auth renews the login cookie now and then, so people who use the app stay logged in.
  for (const cookie of headers.getSetCookie()) c.header("Set-Cookie", cookie, { append: true });
  c.set("userId", session.user.id);
  await next();
});