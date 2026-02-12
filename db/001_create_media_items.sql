-- Migration SQL: create media_items table for MoodMatch
-- Run in Supabase SQL editor or via psql with a service_role key

create table if not exists public.media_items (
  id text primary key,
  title text not null,
  type text,
  source text,
  url text,
  image text,
  energy_score integer,
  valence_score integer,
  complexity_score integer,
  genres text[],
  safety_flags text[],
  created_at timestamptz default now()
);

-- Optional indexes to help common filters and score ordering
create index if not exists media_items_energy_idx on public.media_items (energy_score);
create index if not exists media_items_valence_idx on public.media_items (valence_score);
create index if not exists media_items_complexity_idx on public.media_items (complexity_score);

-- Indexing arrays can help overlap queries (e.g. safety_flags overlaps)
create index if not exists media_items_safety_flags_gin on public.media_items using gin (safety_flags);

-- Use text pattern indexes if you want fast title searches
create index if not exists media_items_title_idx on public.media_items (lower(title) text_pattern_ops);

-- NOTE: You may need to adjust indexes and permissions for production usage.
