-- Meta (Facebook + Instagram) publishing integration.
-- Tracks where each content piece was published and caches its latest insights.
-- Safe to run on existing databases.

alter table public.content_pieces
  add column if not exists fb_post_id      text,           -- {page-id}_{story-id} returned by /{page}/photos
  add column if not exists ig_media_id     text,           -- media id returned by /{ig-user}/media_publish
  add column if not exists permalink_fb    text,
  add column if not exists permalink_ig    text,
  add column if not exists published_at    timestamptz,
  add column if not exists metrics         jsonb default '{}'::jsonb,   -- last fetched insights snapshot
  add column if not exists metrics_synced_at timestamptz;

-- Helpful for the Métricas dashboard, which lists only published pieces newest-first.
create index if not exists content_pieces_published_at_idx
  on public.content_pieces (published_at desc);
