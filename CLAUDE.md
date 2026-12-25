# MiniVerse

A minifigure collection tracker. Public, deployable, multi-user. Owner is a beginner with GitHub and dev tools: explain every command simply, run things yourself where possible (start the dev server, check pages in the browser), and make small clear git commits per feature.

## Stack (free tiers only)
Next.js App Router, TypeScript, Tailwind, shadcn/ui, Supabase (auth email + Google, Postgres with row-level security, photo storage), Vercel. Forms: react-hook-form + zod. Icons: lucide-react only. Tests: vitest. Never commit secrets; `.env.example` is tracked, `.env.local` is not.

## Features
1. Auth (sign up/in/out), each user sees only their own data (RLS).
2. Minifigs: name, series/theme, year, status (Owned / Wishlist / Duplicate for trade), condition (sealed / loose / complete), price paid, notes, photo.
3. Collection page: grid/table toggle, search, filters, sort, pagination, optimistic updates.
4. Series page: completion per series (e.g. 9/12) with missing figures listed. Users enter their own series and totals (no built-in catalog).
5. Dashboard: owned, wishlist, total spent, recently added, most valuable. Real data only.
6. Optional public profile /u/username with private toggle.
7. Export CSV / JSON.
8. SEO: titles, meta, Open Graph image, favicon.
Seed demo data for a demo account. A few tests (series completion). Lint and typecheck must pass.

## Design system (redesign, blue and yellow, waiting for the owner's OK)
Idea: a toy-shop display shelf. The mood is a clear blue night with yellow lit windows. Figures stand on a bright blue shelf board with their name on a shelf-edge label. Missing or wanted figures are shadows.
- Landing page: keep it minimal and retro (owner asked). One headline, one button, one 3D figure on colour bands, three flat panels, short footer. Do not add sections.
- Fonts: Pixelify Sans (`font-retro`, blocky pixel letters, owner asked) for titles, buttons, menus and labels; Rubik for sentences. The landing headline is made of bricks (`brick-text.tsx`). Colours are tokens in `src/app/globals.css`: blues everywhere, yellow for actions and light. Dark is the default; the landing page is always blue.
- The 3D figures are our own design: `src/lib/figure/` (specs, builder, lights). `scripts/render-figures.mjs` draws them to `public/figures/`. Never copy LEGO's figure shape or real characters.
- Not a photo feed. Owner said "don't make it like another Instagram": no feed, no round avatars, no follower counts, no hearts. Instead: the street (each collector is a lit window), lamps instead of likes, knocking instead of friend requests, notes on the glass instead of comments, film scenes made from your own figures, and a swap table for trades.
- Screens live in `src/components/screens/`; files in `src/app/` are thin wrappers.
- `src/lib/store.tsx` holds sample data in memory (`src/lib/demo.ts`). The backend step replaces its insides and keeps the same function names.

## Backend plan (not started)
Supabase goes away: Neon (Postgres), Better Auth (login), Cloudflare R2 (photos), Vercel (hosting). `src/lib/supabase`, `src/lib/minifigs` and `supabase/` are old and unused by the new screens. Until then there is no real login and pages are open.

## Phase 2 (do NOT build yet)
Camera/upload button that identifies a minifig with an AI model. Keep a `src/lib/identify/` folder with a typed interface ready.

## Build plan and status
- [x] 1. Scaffold (done, committed)
- [x] 2. Design system tokens, fonts, pixel logo, theme toggle (done; home page is a temporary style preview)
- [x] 3. Supabase SQL: tables, RLS, storage bucket, demo seed (written, NOT yet run against a real Supabase project)
  - supabase/schema.sql is pasted into the Supabase SQL Editor. Tables: profiles, series, minifigs. Public profile data is served only via the security-definer functions get_public_profile / get_public_figures (no price or notes). Photos: private bucket `minifig-photos`, path `<user id>/<file>`.
  - Series "missing figures" = the series' wishlist figures by name, plus (total_count - owned - wishlist) unnamed slots.
  - Demo data lives in src/lib/demo-data.ts; `npm run seed` loads it (needs service role key + DEMO_PASSWORD in .env.local).
  - Supabase project `miniverse` (ref fnzvunziejarkqpkzdjv, Tokyo, Free) is created; schema.sql has been run successfully; "Confirm email" is OFF for testing (turn ON before launch); URL + publishable key are in .env.local. Google sign-in not configured yet. New projects don't auto-grant API access to tables, so schema.sql has explicit grants.
- [x] 4. Auth (email sign up/log in/log out verified end-to-end against the real Supabase project; Google button is wired but Google provider is NOT configured yet; Next 16 uses src/proxy.ts instead of middleware; a throwaway test user claude-test@miniverse-test.dev exists in Supabase Auth and can be deleted)
- [x] 5. Minifig data layer, add/edit form, photo upload (done and verified in browser: add, edit, delete, photo upload, validation; /collection is a plain list until step 6; a throwaway user claude-form-test@miniverse-test.dev also exists in Supabase Auth and can be deleted)
- [x] 6. Collection page (grid/table, search, filters, sort, pagination, optimistic status/delete; verified in browser)
- [x] 7. Series page + tests (users create their own series; wording is "N owned, M to find" because the owner found "9/12" confusing; owner wants a Letterboxd-style experience for minifigs, social features not built yet)
- [x] 8. Dashboard (verified)
- [x] 9. App shell, command palette, skeletons, toasts, empty states (verified)
- [x] 10. Public profile (/settings form + /u/username via security-definer functions; verified anonymously)
- [x] 11. Export (/export?format=csv|json, formula-safe CSV; verified)
- [x] 12. Landing page + SEO (live demo table, OG image, icon.svg, robots, sitemap, metadataBase from NEXT_PUBLIC_SITE_URL)
- [~] 13. README written (done). Remaining with the owner: push to GitHub, Vercel deploy, Supabase redirect URLs, Google provider, turn Confirm email ON

Commit trailer: `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`

## Social layer (added after step 13)
Owner wants a "Letterboxd for minifigs" (BUILT and the SQL was run on the Supabase project; verified: rating, review, public series, follow, feed; second throwaway user claude-follow-test@miniverse-test.dev exists): rating (1-5) + public review per figure, series that can be made public, follow other collectors, /explore (collector search + feed of people you follow), /u/username and /u/username/series/id. Requires the updated supabase/schema.sql to be re-run in the SQL Editor (adds minifigs.rating/review, series.is_public, follows table, and public functions get_public_profile/figures/series/series_figures, list_public_profiles, get_feed). Price and private notes are never returned by public functions.
