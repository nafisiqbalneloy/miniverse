# MiniVerse

A minifigure collection tracker. Public, deployable, multi-user. Owner is a beginner with GitHub and dev tools: explain every command simply, run things yourself where possible (start the dev server, check pages in the browser), and make small clear git commits per feature.

## Stack (free tiers only)
Next.js App Router, TypeScript, Tailwind, Better Auth (email + password), Neon Postgres (data and photos, Singapore), Vercel (project `miniverse`, team `neelfish`, functions in sin1). Icons: lucide-react only. Tests: vitest. Never commit secrets; `.env.example` is tracked, `.env.local` is not. Live: https://miniverse-amber.vercel.app. A push to `main` deploys.

## Design system (blue and yellow, owner approved: "use this same design, only add logic")
Idea: a toy-shop display shelf. The mood is a clear blue night with yellow lit windows. Figures stand on a bright blue shelf board with their name on a shelf-edge label. Missing or wanted figures are shadows.
- Landing page: keep it minimal and retro (owner asked). One headline, one button, one 3D figure on colour bands, three flat panels, short footer. Do not add sections.
- Fonts: Pixelify Sans (`font-retro`, blocky pixel letters, owner asked) for titles, buttons, menus and labels; Rubik for sentences. The landing headline is made of bricks (`brick-text.tsx`). Colours are tokens in `src/app/globals.css`: blues everywhere, yellow for actions and light. Dark is the default; the landing page is always blue.
- The 3D figures are our own design: `src/lib/figure/` (specs, builder, lights). `scripts/render-figures.mjs` draws them to `public/figures/`. Never copy LEGO's figure shape or real characters.
- Not a photo feed. Owner said "don't make it like another Instagram": no feed, no round avatars, no follower counts, no hearts. Instead: the street (each collector is a lit window), lamps instead of likes, knocking instead of friend requests, notes on the glass instead of comments, film scenes made from your own figures, and a swap table for trades.
- After changing code run `npm run format` (Prettier). README pictures are in `docs/screenshots/`.
- Screens live in `src/components/screens/`; files in `src/app/` are thin wrappers.
- `src/lib/store.tsx` is what screens use: it shows a change at once, calls a server action, and takes it back with a message if saving fails.

## Backend
- `db/schema.sql` is idempotent and runs before every build (`scripts/migrate.mjs`). Change tables there, additive only.
- `src/lib/server/world.ts` is the only place data is read for screens, so privacy rules live there: private prices and notes go only to the owner, closed windows send no shelf. The viewer's own id is always "me" in the browser.
- `src/lib/server/actions.ts` is the only place data is changed. Every action checks the session, ownership and input.
- Photos are JPEGs shrunk in the browser, stored in the `photo` table, served by `/api/photo/[id]` after an access check.
- The login key is `BETTER_AUTH_SECRET`, or is derived from `DATABASE_URL` when that is not set (changing the database password then logs everyone out).
- `DATABASE_URL` comes from the Neon integration in Vercel. Never print or copy it.
- Not built: password reset by email (needs an email service), Google login, reporting/blocking.

## Phase 2 (do NOT build yet)
Camera/upload button that identifies a minifig with an AI model. Keep a `src/lib/identify/` folder with a typed interface ready.

Commits: always authored as the owner, `Nafis Iqbal Neloy <162834266+nafisiqbalneloy@users.noreply.github.com>`, with no Claude co-author line (owner asked).
