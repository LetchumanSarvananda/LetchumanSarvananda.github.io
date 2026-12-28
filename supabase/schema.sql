-- ============================================================================
-- Sarvananda Letchuman Portfolio — Supabase Backend Setup (FREE Tier Ready)
-- Run this ENTIRE script once in Supabase → SQL Editor → New Query → Run
-- ============================================================================

-- 1. Main site content table (single document per portfolio for simple sync)
create table if not exists public.portfolio_content (
  id text primary key,
  content jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id)
);

-- 2. Public News Feed Subscribers (anyone can subscribe, ONLY owner can read/delete)
create table if not exists public.subscribers (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  name text,
  topics text[] not null default array['Publications'],
  created_at timestamptz not null default now()
);

-- 3. Public Contact / Collaboration Messages (anyone can submit, ONLY owner can read/manage)
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  organization text,
  subject text not null,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- 4. Enable Row-Level Security (RLS) on every table
alter table public.portfolio_content enable row level security;
alter table public.subscribers enable row level security;
alter table public.contact_messages enable row level security;

-- Helper: Replace the email below with the researcher's real admin login email
-- OR create only ONE user in Supabase Auth (disable public signups in Auth settings).
-- Using `auth.role() = 'authenticated'` is secure when public signups are disabled.

-- Portfolio content: everyone can READ; only signed-in owner can INSERT/UPDATE
drop policy if exists "Public read portfolio" on public.portfolio_content;
create policy "Public read portfolio"
  on public.portfolio_content
  for select
  using (true);

drop policy if exists "Owner insert portfolio" on public.portfolio_content;
create policy "Owner insert portfolio"
  on public.portfolio_content
  for insert
  to authenticated
  with check (true);

drop policy if exists "Owner update portfolio" on public.portfolio_content;
create policy "Owner update portfolio"
  on public.portfolio_content
  for update
  to authenticated
  using (true)
  with check (true);

-- Subscribers: anyone can SUBSCRIBE; only signed-in owner can VIEW/DELETE
drop policy if exists "Public subscribe" on public.subscribers;
create policy "Public subscribe"
  on public.subscribers
  for insert
  with check (true);

drop policy if exists "Owner read subscribers" on public.subscribers;
create policy "Owner read subscribers"
  on public.subscribers
  for select
  to authenticated
  using (true);

drop policy if exists "Owner delete subscribers" on public.subscribers;
create policy "Owner delete subscribers"
  on public.subscribers
  for delete
  to authenticated
  using (true);

-- Contact messages: anyone can SUBMIT; only signed-in owner can VIEW/UPDATE/DELETE
drop policy if exists "Public send message" on public.contact_messages;
create policy "Public send message"
  on public.contact_messages
  for insert
  with check (true);

drop policy if exists "Owner read messages" on public.contact_messages;
create policy "Owner read messages"
  on public.contact_messages
  for select
  to authenticated
  using (true);

drop policy if exists "Owner update messages" on public.contact_messages;
create policy "Owner update messages"
  on public.contact_messages
  for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Owner delete messages" on public.contact_messages;
create policy "Owner delete messages"
  on public.contact_messages
  for delete
  to authenticated
  using (true);

-- 5. Public Storage Bucket for uploaded portraits, paper covers, team photos & logos
insert into storage.buckets (id, name, public)
values ('portfolio-media', 'portfolio-media', true)
on conflict (id) do update set public = true;

drop policy if exists "Public view portfolio media" on storage.objects;
create policy "Public view portfolio media"
  on storage.objects
  for select
  using (bucket_id = 'portfolio-media');

drop policy if exists "Owner upload portfolio media" on storage.objects;
create policy "Owner upload portfolio media"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'portfolio-media');

drop policy if exists "Owner update portfolio media" on storage.objects;
create policy "Owner update portfolio media"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'portfolio-media');

drop policy if exists "Owner delete portfolio media" on storage.objects;
create policy "Owner delete portfolio media"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'portfolio-media');
