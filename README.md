# Filemon Matthew: Portfolio

Next.js 16 + Tailwind + Supabase. Public portfolio plus a private `/admin` page to add, edit and delete projects without touching code.

Until Supabase is connected, the site shows 3 sample projects (Kotak Tugas, Smart Waste Sorter, Concurrent vs Parallel AI Workloads) so it works immediately.

## 1. Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000

## 2. Create a NEW Supabase project (separate from Kotak Tugas)

1. Go to supabase.com, click **New project**, name it e.g. `portfolio`.
2. Open **SQL Editor**, paste everything in `supabase/schema.sql`, and run it.
3. Open **Authentication > Users > Add user**, create a user with your email `filemonmatthew@gmail.com` and a strong password (tick "Auto confirm user").
4. Game leaderboards use Google login at `/masuk`, so "Allow new users to sign up" stays **on** with "Confirm email" **on**. Admin rights are tied to one email in the database policies, not to being signed in.
5. Open **Project Settings > API** and copy the Project URL and the publishable (anon) key.

## 3. Environment variables

Copy `.env.example` to `.env.local` and fill in the URL and key. Restart `npm run dev`.

## 4. Add projects

Go to `/admin`, sign in, click **New project**. Title, tagline, description, tech stack, links and a cover image URL are all form fields. Tick **Published** to show it on the site. The site updates within about a minute.

The sample projects only show while the database is empty. Once you add your first real project they disappear, so re-add any of them you want to keep.

## 5. Deploy (Vercel)

1. Push this folder to a new GitHub repo, e.g. `portfolio`.
2. Import it on vercel.com.
3. Add the same three environment variables from `.env.example` in Vercel project settings.
4. Deploy. Put the resulting link in your internship applications and on LinkedIn.

## Where things are

- `app/page.tsx`: home page (hero, about, projects, contact)
- `app/projects/[slug]/page.tsx`: project detail page
- `app/admin/*`: admin login, list, new and edit forms
- `lib/types.ts`: your name, links and email (`PROFILE`)
- `lib/seed.ts`: sample projects shown before the database has data
- `supabase/schema.sql`: table and security rules (only your email can write)
#
