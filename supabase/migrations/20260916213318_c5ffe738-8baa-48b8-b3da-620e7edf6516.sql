create table if not exists public.not_found_hits (
  id uuid primary key default gen_random_uuid(),
  path text not null,
  referrer text,
  user_agent text,
  created_at timestamptz not null default now()
);
create index if not exists not_found_hits_created_at_idx on public.not_found_hits (created_at desc);
grant select, delete on public.not_found_hits to authenticated;
grant all on public.not_found_hits to service_role;
alter table public.not_found_hits enable row level security;
drop policy if exists "Admins read missing page hits" on public.not_found_hits;
create policy "Admins read missing page hits" on public.not_found_hits for select to authenticated using (public.has_role(auth.uid(), 'admin'));
drop policy if exists "Admins clear missing page hits" on public.not_found_hits;
create policy "Admins clear missing page hits" on public.not_found_hits for delete to authenticated using (public.has_role(auth.uid(), 'admin'));