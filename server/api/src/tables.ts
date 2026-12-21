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

  // Their own animal, if they drew one. It's two frames of 28 x 18 squares, with one letter per square,
  // and then up to 8 colors they picked themselves, which the digits 0 to 7 in the squares stand for.
  await sql`alter table profile add column if not exists drawing text`;

  // Whether anyone can see their page, or only their friends.
  await sql`alter table profile add column if not exists public boolean not null default false`;

  // What other people see on their page: one grand total, or a total for each category. Sites are only
  // listed by name in the "shown" categories.
  await sql`
    alter table profile
      add column if not exists only_total boolean not null default false,
      add column if not exists shown text[] not null default '{social media,games}'
  `;

  // Whether other people see the time of day bars on their page.
  await sql`alter table profile add column if not exists show_hours boolean not null default true`;

  // Admins can open anyone's page, to check on people misusing the site. Nothing on the website can change this,
  // only make-admin.sh on the server.
  await sql`alter table profile add column if not exists admin boolean not null default false`;

  // One row per friendship, or per request that hasn't been accepted yet. It points at "profile" instead of
  // "user", because you need a username to have friends.
  await sql`
    create table if not exists friendship (
      from_user  text        not null references profile (user_id) on delete cascade,
      to_user    text        not null references profile (user_id) on delete cascade,
      accepted   boolean     not null default false,
      created_at timestamptz not null default now(),
      primary key (from_user, to_user)
    )
  `;

  // Two people can only have one row between them, no matter who asked.
  await sql`
    create unique index if not exists friendship_pair
    on friendship (least(from_user, to_user), greatest(from_user, to_user))
  `;

  // Deletes someone's history when their account is deleted. "not valid" means it doesn't mind old test
  // rows that never belonged to anyone.
  await sql`
    alter table usage
      drop constraint if exists usage_user,
      add constraint usage_user foreign key (user_id) references "user" (id) on delete cascade not valid
  `;
}
