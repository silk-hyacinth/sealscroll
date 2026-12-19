// Connects to the database.
import postgres from "postgres";

export const sql = postgres({
  host: "db",
  username: process.env.POSTGRES_USER,
  password: process.env.POSTGRES_PASSWORD,
  database: process.env.POSTGRES_DB,
  onnotice: () => {}, // hides the "table already exists, skipping" messages at startup
});