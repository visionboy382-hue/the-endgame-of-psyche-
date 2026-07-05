-- ============================================================
-- PSYCHE · population_stats
-- ONE-TIME migration for the new analytics table (NOT a re-run of
-- schema.sql or seed.sql). Run once in Supabase → SQL Editor.
-- The Render cron writes KMeans cluster results here; the app reads them.
-- ============================================================

create table if not exists public.population_stats (
  id          int primary key default 1,
  payload     jsonb not null,
  updated_at  timestamptz not null default now(),
  constraint  population_stats_singleton check (id = 1)
);

alter table public.population_stats enable row level security;

-- aggregate, non-PII -> the app (anon) may read it
drop policy if exists "popstats read" on public.population_stats;
create policy "popstats read" on public.population_stats
  for select to anon, authenticated using (true);

-- No insert/update policy on purpose: only the cron's SERVICE key writes here
-- (the service key bypasses RLS). The anon app can never overwrite it.
