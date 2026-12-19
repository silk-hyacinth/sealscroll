create table usage (
  user_id    text        not null,
  device_id  text        not null,
  day        date        not null,  -- the date on the user's device
  hour       smallint    not null,  -- the hour on the user's device, 0–23, or -1 for a whole day
  domain     text        not null,
  seconds    integer     not null default 0,
  scroll_px  bigint      not null default 0,
  background_seconds integer not null default 0,  -- played sound while not being looked at
  updated_at timestamptz not null default now(),
  primary key (user_id, device_id, day, hour, domain)
);