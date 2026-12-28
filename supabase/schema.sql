-- Run once in the Supabase SQL editor.
create table if not exists public.jtap_state (
  id int primary key check (id = 1),
  version int not null,
  data jsonb not null
);

-- Row level security with no policies: the publishable key can read and write nothing.
-- Only the server, using the secret key, has access. This table holds the admin password hash.
alter table public.jtap_state enable row level security;
revoke all on public.jtap_state from anon, authenticated;
grant select, insert, update on public.jtap_state to service_role;
