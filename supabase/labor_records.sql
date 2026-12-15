-- Café Valle Verde 3.0 · tabla de labores con RLS y tiempo real.
-- Ejecuta este archivo completo en el SQL Editor de Supabase.

create table if not exists public.labor_records (
  id text primary key,
  date text not null,
  lote_id text not null,
  lote_name text,
  labor text not null,
  activity text,
  renovation_step_id text,
  product text,
  quantity numeric,
  unit text,
  dose numeric,
  dose_unit text,
  hectares numeric,
  obreros numeric,
  jornales numeric,
  notes text
);
create index if not exists labor_records_date_idx on public.labor_records (date desc);

alter table public.labor_records enable row level security;
grant select, insert, update, delete on table public.labor_records to authenticated;
drop policy if exists "labor_records_select" on public.labor_records;
create policy "labor_records_select" on public.labor_records for select to authenticated using (true);
drop policy if exists "labor_records_insert" on public.labor_records;
create policy "labor_records_insert" on public.labor_records for insert to authenticated with check (true);
drop policy if exists "labor_records_update" on public.labor_records;
create policy "labor_records_update" on public.labor_records for update to authenticated using (true) with check (true);
drop policy if exists "labor_records_delete" on public.labor_records;
create policy "labor_records_delete" on public.labor_records for delete to authenticated using (true);

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1
       from pg_publication_tables
       where pubname = 'supabase_realtime'
         and schemaname = 'public'
         and tablename = 'labor_records'
     ) then
    alter publication supabase_realtime add table public.labor_records;
  end if;
end
$$;
