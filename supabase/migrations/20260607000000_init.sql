-- Properties table
create table if not exists public.properties (
  id uuid primary key default gen_random_uuid(),
  name_es text not null default '',
  name_en text default '',
  name_fr text default '',
  description_es text default '',
  description_en text default '',
  description_fr text default '',
  type text default 'Residencia',
  zone text default '',
  price numeric,
  currency text default 'MXN',
  status text default 'draft' check (status in ('draft', 'published', 'reserved')),
  image_url text,
  rooms jsonb not null default '[]'::jsonb,
  created_by uuid references auth.users(id),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Content pieces table
create table if not exists public.content_pieces (
  id uuid primary key default gen_random_uuid(),
  property_id uuid references public.properties(id) on delete cascade,
  format text not null,   -- e.g. 'Instagram · 1:1', 'Story · 9:16'
  copy text default '',
  tone text default '',
  status text default 'draft' check (status in ('draft', 'ready', 'published')),
  title text,
  image_url text,
  created_by uuid references auth.users(id),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Studio settings (one row per studio)
create table if not exists public.studio_settings (
  id uuid primary key default gen_random_uuid(),
  studio_name text default 'Shoteby State · Maison Studio',
  handle text default '@shoteby.state',
  city text default 'Ciudad de México',
  website text default 'shoteby.estate',
  tagline text default 'La cocina detrás de cada edición.',
  tone_base text default 'Editorial sereno',
  narrative_persona text default 'Nosotros (estudio)',
  avoided_words text default 'lujoso, exclusivo, soñar, oportunidad única',
  active_languages text[] default array['es','en','fr'],
  logo_url text,
  updated_at timestamptz default now()
);

-- Enable RLS
alter table public.properties enable row level security;
alter table public.content_pieces enable row level security;
alter table public.studio_settings enable row level security;

-- Allow authenticated users to do everything (team tool)
create policy "authenticated_all_properties" on public.properties
  for all to authenticated using (true) with check (true);

create policy "authenticated_all_content" on public.content_pieces
  for all to authenticated using (true) with check (true);

create policy "authenticated_all_settings" on public.studio_settings
  for all to authenticated using (true) with check (true);

-- Seed a default studio settings row
insert into public.studio_settings (id) values (gen_random_uuid()) on conflict do nothing;
