-- Run this once in the SQL editor of your NEW Supabase project.

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  tagline text not null default '',
  description text not null default '',
  category text not null default 'Web',
  tags text[] not null default '{}',
  tech text[] not null default '{}',
  status text not null default 'Completed',
  featured boolean not null default false,
  published boolean not null default true,
  image_url text,
  demo_url text,
  repo_url text,
  year int,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

alter table public.projects enable row level security;

-- Anyone can read published projects.
create policy "Public can read published projects"
  on public.projects for select
  using (published = true);

-- Only the admin email can read drafts and change data.
create policy "Admin can read all projects"
  on public.projects for select
  to authenticated
  using ((auth.jwt() ->> 'email') = 'filemonmatthew@gmail.com');

create policy "Admin can insert projects"
  on public.projects for insert
  to authenticated
  with check ((auth.jwt() ->> 'email') = 'filemonmatthew@gmail.com');

create policy "Admin can update projects"
  on public.projects for update
  to authenticated
  using ((auth.jwt() ->> 'email') = 'filemonmatthew@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'filemonmatthew@gmail.com');

create policy "Admin can delete projects"
  on public.projects for delete
  to authenticated
  using ((auth.jwt() ->> 'email') = 'filemonmatthew@gmail.com');
