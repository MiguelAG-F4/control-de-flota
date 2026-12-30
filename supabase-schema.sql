create table if not exists public.app_data (
    id text primary key,
    payload jsonb not null,
    updated_at timestamptz not null default now()
);

alter table public.app_data enable row level security;

drop policy if exists "app_data_public_read" on public.app_data;
create policy "app_data_public_read"
on public.app_data
for select
to anon
using (true);

drop policy if exists "app_data_public_upsert" on public.app_data;
create policy "app_data_public_upsert"
on public.app_data
for all
to anon
using (true)
with check (true);

do $$
begin
    if not exists (
        select 1
        from pg_publication_tables
        where pubname = 'supabase_realtime'
          and schemaname = 'public'
          and tablename = 'app_data'
    ) then
        alter publication supabase_realtime add table public.app_data;
    end if;
end
$$;
