-- Omoide Yokocho – Supabase setup
-- Run this once in the Supabase Dashboard → SQL Editor → New query.
-- It creates the notes table, the media storage bucket and the RLS policies.

-- ---------------------------------------------------------------------------
-- Table: notes
-- ---------------------------------------------------------------------------
create table if not exists public.notes (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  author      text not null check (char_length(author) between 1 and 50),
  title       text not null check (char_length(title) between 1 and 100),
  content     text,
  latitude    float8 not null check (latitude between -90 and 90),
  longitude   float8 not null check (longitude between -180 and 180),
  media_url   text,
  media_type  text check (media_type in ('image', 'video', 'audio'))
);

-- The app always loads the notes of one username
create index if not exists notes_author_idx on public.notes (author);

-- ---------------------------------------------------------------------------
-- Row Level Security
-- The app has no real login (simulated with a username), so requests come
-- from the "anon" role. RLS is enabled and only allows the four CRUD actions
-- on this table; nothing else is exposed.
-- ---------------------------------------------------------------------------
alter table public.notes enable row level security;

-- Newer Supabase projects no longer grant table access to the API roles
-- automatically, so the anon role needs explicit privileges. RLS still applies.
grant select, insert, update, delete on table public.notes to anon;

drop policy if exists "notes_select" on public.notes;
drop policy if exists "notes_insert" on public.notes;
drop policy if exists "notes_update" on public.notes;
drop policy if exists "notes_delete" on public.notes;

create policy "notes_select" on public.notes
  for select to anon using (true);

create policy "notes_insert" on public.notes
  for insert to anon with check (char_length(author) > 0);

create policy "notes_update" on public.notes
  for update to anon using (true) with check (char_length(author) > 0);

create policy "notes_delete" on public.notes
  for delete to anon using (true);

-- ---------------------------------------------------------------------------
-- Storage bucket: note-media (photos, videos, voice messages)
-- Public, so the app can show media through its public URL.
-- 50 MB is the maximum file size on the free plan.
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('note-media', 'note-media', true, 52428800, array['image/*', 'video/*', 'audio/*'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "note_media_select" on storage.objects;
drop policy if exists "note_media_insert" on storage.objects;
drop policy if exists "note_media_update" on storage.objects;
drop policy if exists "note_media_delete" on storage.objects;

create policy "note_media_select" on storage.objects
  for select to anon using (bucket_id = 'note-media');

create policy "note_media_insert" on storage.objects
  for insert to anon with check (bucket_id = 'note-media');

create policy "note_media_update" on storage.objects
  for update to anon using (bucket_id = 'note-media');

create policy "note_media_delete" on storage.objects
  for delete to anon using (bucket_id = 'note-media');
