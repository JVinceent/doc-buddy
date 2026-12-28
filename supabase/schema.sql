-- Doc Buddy: where demo consults are saved. Made-up health data only.
-- In Supabase, open the SQL Editor, paste all of this and press Run. It is safe to run again.

create table if not exists public.consults (
  patient_key text primary key,
  doctor_key  text not null unique,
  created_at  timestamptz not null default now(),
  -- Goes up by one with every save, so one side can never overwrite the other's newer save.
  version     integer not null default 0,
  data        jsonb not null
);

create index if not exists consults_created_at on public.consults (created_at);

-- Row Level Security is on with no policies, so nobody gets in with a public key.
alter table public.consults enable row level security;
revoke all on table public.consults from anon, authenticated;

-- Only our own server, which holds the secret key.
grant select, insert, update, delete on table public.consults to service_role;

-- Demo consults older than one day: the server never opens them, and it deletes them whenever a new demo starts.
-- The consult of a person who signed up has an owner, and stays until they delete their account.
-- To delete the old demos by hand:
--   delete from public.consults where created_at < now() - interval '1 day' and data->>'owner' is null;
