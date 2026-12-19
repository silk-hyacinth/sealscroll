// Creates the app's own tables when the API starts.
// To add a table, add another "create table if not exists" below. To add a column
// to a table that already has data, add "alter table ... add column if not exists".
import { sql } from "./db.ts";

export async function setUpTables() {
  // One row per person, holding what other people can see about them.
  // The "user" table belongs to Better Auth, and deleting a user there deletes their profile too.
  await sql`
    create table if not exists profile (
      user_id    text        primary key references "user" (id) on delete cascade,
      username   text        not null unique,
      created_at timestamptz not null default now()
    )
  `;

  // How their page looks: the theme, the color they picked if it's the flat one, and their animal.
  await sql`
    alter table profile
      add column if not exists theme text,
      add column if not exists color text,
      add column if not exists animal text
  `;

  // Deletes someone's history when their account is deleted. "not valid" means it doesn't mind old test
  // rows that never belonged to anyone.
  await sql`
    alter table usage
      drop constraint if exists usage_user,
      add constraint usage_user foreign key (user_id) references "user" (id) on delete cascade not valid
  `;
}
