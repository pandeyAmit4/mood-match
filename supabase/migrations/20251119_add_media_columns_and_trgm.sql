-- 2025-11-19 Add media_items columns and pg_trgm + fuzzy search function

-- Ensure pg_trgm extension (required for similarity & % operator)
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Add new text columns to media_items (nullable)
ALTER TABLE IF EXISTS media_items
  ADD COLUMN IF NOT EXISTS artist TEXT,
  ADD COLUMN IF NOT EXISTS author TEXT,
  ADD COLUMN IF NOT EXISTS short_description TEXT,
  ADD COLUMN IF NOT EXISTS description TEXT;

-- Create function to perform fuzzy search leveraging pg_trgm
-- The function returns setof media_items with optional filtering (type, genres, safe)
CREATE OR REPLACE FUNCTION public.search_media(
  q text,
  lim integer DEFAULT 12,
  type_filter text DEFAULT NULL,
  genres_filter text[] DEFAULT NULL,
  safe boolean DEFAULT false
)
RETURNS SETOF media_items LANGUAGE plpgsql STABLE AS $$
BEGIN
  RETURN QUERY
  SELECT *
  FROM media_items
  WHERE
    (type_filter IS NULL OR type = type_filter)
    AND (genres_filter IS NULL OR genres && genres_filter)
    AND (
      q IS NULL OR q = '' OR (
        similarity(title, q) > 0.25
        OR similarity(coalesce(artist, ''), q) > 0.25
        OR similarity(coalesce(author, ''), q) > 0.25
      )
    )
    AND (
      NOT safe OR NOT (safety_flags && ARRAY['violence','gore','sexual_content','drugs']::text[])
    )
  ORDER BY GREATEST(similarity(title, q), similarity(coalesce(artist, ''), q), similarity(coalesce(author, ''), q)) DESC NULLS LAST
  LIMIT lim;
END; $$;

-- Optionally create an index to speed up trgm search on title, artist, author
CREATE INDEX IF NOT EXISTS idx_media_items_title_trgm ON media_items USING gin (title gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_media_items_artist_trgm ON media_items USING gin (artist gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_media_items_author_trgm ON media_items USING gin (author gin_trgm_ops);

-- Also ensure genres and safety flag indexes exist (optional)
CREATE INDEX IF NOT EXISTS idx_media_items_genres ON media_items USING gin (genres);
CREATE INDEX IF NOT EXISTS idx_media_items_safety_flags ON media_items USING gin (safety_flags);

-- Done
