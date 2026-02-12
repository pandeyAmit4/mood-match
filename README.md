# MoodMatch (Next.js App Router Starter)

MoodMatch is a sensory-first entertainment recommender. This starter contains a minimal, runnable implementation of the Sensory Tuner, Vibe Radar, and a lightweight in-memory "seed" that behaves as a database fallback when you haven't configured Supabase.

## What is included

- Next.js App Router skeleton
- Tailwind CSS for styling
- Zustand store for UI tuning state
- Recharts VibeRadar component
- Simple recommendation API route backed by Supabase (or local fallback)
- Seed script to upsert demo items

## Run locally

1) Install dependencies

```bash
cd "./NEW VENTURE/Mood-match"
npm install
```

2) Run dev server

```bash
npm run dev
```

3) (Optional) Seed sample data to in-memory or Supabase

The repository includes two seed runners:

 - `npm run seed` (recommended): compiles the TypeScript seed script and runs it.
 - `npm run seed:dev`: runs the seed script directly using `ts-node` for development.

```bash
# compile + run (recommended; works on most Node installations)
npm run seed

# run directly with ts-node (dev only; you may need ts-node installed)
npm run seed:dev
```

Before running the seed script, make sure to copy your env file and fill in the API keys:

```bash
cp .env.local.example .env
# edit .env to add SUPABASE_URL, SUPABASE_ANON_KEY, TMDB_API_KEY etc.
```

Example (seed using TMDB and Jikan into Supabase):

```bash
TMDB_API_KEY=<your_tmdb_key> SEED_JIKAN=1 SUPABASE_URL=<your_url> SUPABASE_ANON_KEY=<your_key> npm run seed
```

## Environment variables

 - `OPENLIBRARY` or `SEED_OPENLIBRARY` — Optional: enable OpenLibrary seeding for books
 - `SEED_LIMIT` — Optional: number of items to seed per provider (default: 200)

### Admin / migration notes

- `SUPABASE_SERVICE_ROLE_KEY` — optional, but recommended for local seeding and admin tasks; when present it will be used for upserts during the seed script so RLS (Row Level Security) or other policies don't block writes.
- To run the migration via the Supabase CLI (optional):

```
# requires `supabase` CLI installed and `SUPABASE_URL`/`SUPABASE_SERVICE_ROLE_KEY` in your env
supabase db push
```

If you don't want to install the CLI you can also copy the SQL from `db/001_create_media_items.sql` and run it in the Supabase SQL editor.

Notes about TBDB:
- `TBDB_ACCESS_TOKEN` is included in `.env`/`.env.local.example` as a placeholder, but the application does not currently use it; it's reserved for future integrations with a third-party database if needed.

## Next steps

- Implement TMDB, Jikan integration
- Build normalization rules further
- Add Supabase table schema and production seeding
## Supabase table schema

If you create a table named `media_items`, use the following columns to match the seed script and queries:

SQL (Postgres):

```sql
create table if not exists media_items (
	id text primary key,
	title text,
  genres text[],
  safety_flags text[]
	type text,
	source text,
 - The seed script now derives `genres` and `safety_flags` from external API metadata (TMDB/Jikan/OpenLibrary). When `Safe Mode` is enabled in the UI, the recommendation query filters results to exclude items with flags like `violence`, `gore`, `sexual_content`, or `drugs`.
	valence_score int,
	complexity_score int
);
```

When using Supabase, fill `SUPABASE_URL` and `SUPABASE_ANON_KEY` in `.env.local` and run `npm run seed`.

To create the `media_items` table in your Supabase project, run the migration SQL `db/001_create_media_items.sql` from the Supabase SQL editor or using the Supabase CLI.

- Expand shareable images with `html-to-image`/Satori

## Notes
- This project now runs on Next.js 16 and React 19. Some third-party libraries were upgraded to versions that explicitly support React 19 (e.g., Recharts v3, Zustand v5, Lucide v0.554).
- When using local dev without Supabase, the app will use an in-memory fallback DB; for production, configure Supabase and run the seed script.

Dev Seed scripts:

- `npm run seed` - compile+run the seed script (recommended, works across environments)
- `npm run seed:dev` - attempts to run TypeScript seed directly via `ts-node` (faster for iterative dev runs); if `ts-node` is unavailable or fails, it will fallback to `seed:dev:fast`.
- `npm run seed:dev:fast` - compile-only and run the compiled JS using Node (fast and works with common Node setups)

### Applying schema migrations (new columns & fuzzy search)

If you added new database columns (artist, author, short_description, description) and the pg_trgm function for server-side fuzzy search, run the migration before seeding:

```bash
# Apply migrations to your Supabase project
npm run migrate

# Seed after migration to populate enriched items
npm run seed
```

If you don't have the Supabase CLI, run the SQL in `supabase/migrations/20251119_add_media_columns_and_trgm.sql` from the Supabase SQL editor.

