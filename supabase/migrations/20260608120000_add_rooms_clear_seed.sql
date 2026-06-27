-- Add rooms column for habitaciones y áreas (nombre, ubicación, m²) stored as JSON.
-- Safe to run on existing databases.
alter table public.properties
  add column if not exists rooms jsonb not null default '[]'::jsonb;

-- Clear the original sample/seed properties so the studio starts empty.
-- (Already applied on the live database via the service key.)
delete from public.properties
where name_es in ('Casa Lavanda', 'Villa Marsella', 'Casa Ribera', 'Loft del Carmen');
