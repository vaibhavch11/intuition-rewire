-- Bookmarks and notes for signed-in readers, alongside lesson_progress.
-- Run once in the Supabase dashboard (SQL Editor), or with `supabase db push`.

-- One row per lesson or problem a reader has saved.
create table if not exists public.lesson_bookmarks (
  user_id uuid not null references auth.users (id) on delete cascade,
  section text not null check (char_length(section) between 1 and 100),
  topic text not null check (char_length(topic) between 1 and 200),
  created_at timestamptz not null default now(),
  primary key (user_id, section, topic)
);

alter table public.lesson_bookmarks enable row level security;

drop policy if exists "Readers see their own bookmarks" on public.lesson_bookmarks;
create policy "Readers see their own bookmarks"
  on public.lesson_bookmarks for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Readers add their own bookmarks" on public.lesson_bookmarks;
create policy "Readers add their own bookmarks"
  on public.lesson_bookmarks for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Readers remove their own bookmarks" on public.lesson_bookmarks;
create policy "Readers remove their own bookmarks"
  on public.lesson_bookmarks for delete
  to authenticated
  using ((select auth.uid()) = user_id);

grant select, insert, delete on public.lesson_bookmarks to authenticated;

-- One note per lesson per reader.
create table if not exists public.lesson_notes (
  user_id uuid not null references auth.users (id) on delete cascade,
  section text not null check (char_length(section) between 1 and 100),
  topic text not null check (char_length(topic) between 1 and 200),
  body text not null check (char_length(body) between 1 and 20000),
  updated_at timestamptz not null default now(),
  primary key (user_id, section, topic)
);

alter table public.lesson_notes enable row level security;

drop policy if exists "Readers see their own notes" on public.lesson_notes;
create policy "Readers see their own notes"
  on public.lesson_notes for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Readers write their own notes" on public.lesson_notes;
create policy "Readers write their own notes"
  on public.lesson_notes for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Readers edit their own notes" on public.lesson_notes;
create policy "Readers edit their own notes"
  on public.lesson_notes for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Readers delete their own notes" on public.lesson_notes;
create policy "Readers delete their own notes"
  on public.lesson_notes for delete
  to authenticated
  using ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.lesson_notes to authenticated;
