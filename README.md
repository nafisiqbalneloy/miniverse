# MiniVerse

> This is a design preview with sample data only. There is no real login and nothing is saved yet, so no database or keys are needed to run it (`npm install`, `npm run dev`). The Supabase notes below describe the old version, kept on the `old-version` branch, and will change when the new backend is added.

A collection tracker for minifigure collectors. Log what you own, what you want and what you paid. See each series fill up, and share a public page if you like.

Built with Next.js (App Router), TypeScript, Tailwind, shadcn/ui, Supabase (auth, Postgres with row-level security, photo storage) and Vercel. Free tiers only.

## What it does

- Sign up and log in with email (Google is wired up, see "Turn on Google sign-in").
- Add, edit and delete figures with a photo, status (owned, wishlist, duplicate for trade), condition and price.
- Collection page with grid and table views, search, filters, sorting and pagination.
- Series page: enter your own series and totals, see "9/12" and which figures are missing.
- Dashboard: owned, wishlist, total spent, recently added, most valuable.
- Optional public profile at `/u/your-username` (off by default; prices and notes are never shown).
- Export everything as CSV or JSON from Settings.
- Every user can only ever see their own data (row-level security in the database).

## Run it on your computer

You need Node.js 20 or newer.

```bash
npm install
cp .env.example .env.local     # then fill in the values, see below
npm run dev                    # opens on http://localhost:3000
```

Useful commands:

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the site locally |
| `npm run lint` | Check code style |
| `npm run typecheck` | Check types |
| `npm test` | Run the tests |
| `npm run build` | Make the production build |
| `npm run seed` | Fill a demo account with sample figures (needs the service role key) |

## Set up Supabase (the database)

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor**, paste the whole of `supabase/schema.sql`, and run it. It is safe to run again.
3. Open **Project Settings -> API** and copy the project URL and the publishable (anon) key into `.env.local`:

   ```
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```

4. Never commit `.env.local`. Only `.env.example` is tracked.

The `SUPABASE_SERVICE_ROLE_KEY` is only for `npm run seed`. It bypasses all security rules, so keep it on your computer and never add it to Vercel.

## Deploy to Vercel

1. Push this repository to GitHub.
2. On [vercel.com](https://vercel.com) choose **Add New -> Project** and import the repository. Vercel detects Next.js by itself.
3. Under **Environment Variables** add:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_SITE_URL` set to your final address, for example `https://miniverse.vercel.app`
4. Click **Deploy**.
5. In Supabase open **Authentication -> URL Configuration**. Set **Site URL** to your Vercel address and add `https://your-address/auth/callback` to **Redirect URLs**.
6. Before real people use it, open **Authentication -> Providers -> Email** and turn **Confirm email** ON.

## Turn on Google sign-in

1. In Google Cloud Console create an OAuth client (type: Web application).
2. Add the callback URL shown in Supabase under **Authentication -> Providers -> Google** as an authorised redirect URI.
3. Paste the client ID and secret into that Supabase page and enable the provider.

## How it is organised

```
src/app            pages: landing, (auth), (app) signed-in area, u/[username], export
src/components     UI: app shell, minifigs, series, settings, landing, brand
src/lib            logic: validation (zod), data queries and server actions,
                   series completion, dashboard stats, export, Supabase clients
src/lib/identify   Phase 2: typed interface for AI figure identification (not built yet)
supabase/          schema.sql (tables, security rules, storage)
scripts/           seed-demo.ts
```

Security notes: the database enforces who can read and write what (row-level security). Photos live in a private bucket and are shown through short-lived signed links. Public profiles are served only through two database functions that never return price or notes.

## Not affiliated

MiniVerse is an independent collector tool. It is not affiliated with or endorsed by any toy brand.
