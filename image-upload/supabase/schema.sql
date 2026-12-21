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

-- Table access for the Data API (new Supabase projects do not grant this automatically).
grant usage on schema public to anon, authenticated;
grant select on public.projects to anon, authenticated;
grant insert, update, delete on public.projects to authenticated;

-- Cover image storage: public bucket, only the admin can upload or delete.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'project-images',
  'project-images',
  true,
  5242880,
  array['image/png', 'image/jpeg', 'image/webp', 'image/gif']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create policy "Admin can list project images"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'project-images' and (auth.jwt() ->> 'email') = 'filemonmatthew@gmail.com');

create policy "Admin can upload project images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'project-images' and (auth.jwt() ->> 'email') = 'filemonmatthew@gmail.com');

create policy "Admin can update project images"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'project-images' and (auth.jwt() ->> 'email') = 'filemonmatthew@gmail.com')
  with check (bucket_id = 'project-images' and (auth.jwt() ->> 'email') = 'filemonmatthew@gmail.com');

create policy "Admin can delete project images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'project-images' and (auth.jwt() ->> 'email') = 'filemonmatthew@gmail.com');
