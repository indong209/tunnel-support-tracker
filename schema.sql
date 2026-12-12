-- Supabase → SQL Editor 에 붙여 넣고 Run 하세요.
create table if not exists public.docs(
  path text primary key,
  coll text not null,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
create index if not exists docs_coll on public.docs(coll);
alter table public.docs enable row level security;
drop policy if exists docs_read on public.docs;
drop policy if exists docs_ins on public.docs;
drop policy if exists docs_upd on public.docs;
drop policy if exists docs_del on public.docs;
create policy docs_read on public.docs for select to anon, authenticated using (true);
create policy docs_ins on public.docs for insert to anon, authenticated with check (true);
create policy docs_upd on public.docs for update to anon, authenticated using (true) with check (true);
create policy docs_del on public.docs for delete to anon, authenticated using (true);
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.docs to anon, authenticated;
do $$ begin alter publication supabase_realtime add table public.docs; exception when duplicate_object then null; end $$;
