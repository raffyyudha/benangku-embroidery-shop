-- Create hero_slides table for homepage hero
create table if not exists public.hero_slides (
  id uuid primary key default gen_random_uuid(),
  image_url text,
  pretitle text,
  title text,
  description text,
  price_text text,
  button_label text,
  button_url text,
  overlay_opacity numeric default 0.7,
  position int default 1,
  is_active boolean default true,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Basic RLS: anyone can read active slides; only admins can write
alter table public.hero_slides enable row level security;

drop policy if exists hero_slides_read on public.hero_slides;
create policy hero_slides_read on public.hero_slides
  for select using (coalesce(is_active, false) = true);

-- Admin-only writes (expects profiles table with is_admin boolean)
drop policy if exists hero_slides_write on public.hero_slides;
create policy hero_slides_write on public.hero_slides
  for all using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and coalesce(p.is_admin,false) = true
    )
  ) with check (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and coalesce(p.is_admin,false) = true
    )
  );
