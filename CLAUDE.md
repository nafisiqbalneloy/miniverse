# MiniVerse

A minifigure collection tracker. Public, deployable, multi-user. Owner is a beginner with GitHub and dev tools: explain every command simply, run things yourself where possible (start the dev server, check pages in the browser), and make small clear git commits per feature.

## Stack (free tiers only)
Next.js App Router, TypeScript, Tailwind, Better Auth (email + password, Google when its keys are set), Neon Postgres (data and photos, Singapore), Vercel (project `miniverse`, team `neelfish`, functions in sin1). Tests: vitest. Never commit secrets; `.env.example` is tracked, `.env.local` is not. Live: https://miniverse-cases.vercel.app. A push to `main` deploys.

## The idea (owner's redesign, December 2026; replaces the street, lamps, scenes and swaps)
Like Letterboxd for minifigures: upload a photo, it goes into your own glass case. Everyone can look, members can like and add friends. Price tags under figures, total spending on the dashboard and the public page.
- Look: soft brick colours, studded brick buttons, clear glass cases. Day is pale blue with brick clouds; night (cookie `theme`) is dark and the cases glow. Colours are variables in `src/app/globals.css`, in the components layer, so Tailwind utilities win. Bricks and tags keep dark letters at night (`--brick-ink`). No stripes or glare over the figures.
- Each case has a backdrop (`scene`), guessed from its name until the owner picks one. They are our own drawings from `scripts/draw-backdrops.py`; no real logos, buildings or characters.
- Motion: glass doors slide open on a case, a new figure drops in with brick confetti, likes pop, the headline builds itself. All of it stops with "reduce motion".
- Logo: the yellow M with a blue head (`src/components/logo.tsx`, same shape as `src/app/icon.svg`, `favicon.ico` and `apple-icon.png`). Large on the landing page, small elsewhere.
- Brick buttons lift a little and sink when pressed; coloured ones throw a few tiny bricks (`brick-burst.tsx`). Keep motion small: the owner found the first version too bouncy. Actions are bricks (`b`, `b small`); plain `link` is only for names inside a sentence.
- Every figure shows its name on the plate it stands on (`.name`). When adding or moving a figure, people pick one of their cases, a known series, or type a new name (`case-picker.tsx`). No upload button on the dashboard (owner asked); uploading happens inside a case.
- On phones the menu sits at the bottom. Owners arrange figures by dragging (`position`), The background of a photo goes away by itself on upload (`photo-tools.tsx`); picking the figure with a box is only a fallback. The owner did not understand cropping, so keep it automatic.
- Example figures are our own characters in classic yellow (`public/figures/`). Never copy LEGO's figure shape, logos or real characters, and never add shop or catalogue pictures.
- Owner dislikes generic "AI" design. After changing code run `npm run format`.

## Backend
- `db/schema.sql` is idempotent and runs before every build (`scripts/migrate.mjs`). Additive only. Tables of the old features are still there with people's data.
- `src/lib/server/data.ts` is the only place screens read data, so privacy rules live there: closed collections and blocked people see nothing, prices go to visitors only when the case has them on. Total spending is public too (owner asked), but counts only cases with open prices, because older cases were made while totals were private. New cases start with prices open. Account ids never go to the browser, usernames do.
- `src/lib/server/actions.ts` is the only place data is changed. Every action checks the session, ownership and input.
- Photos are cut out and shrunk in the browser: `src/lib/cutout.ts` runs the small U-2-Net model (`public/cutout/figure.onnx`, Apache 2.0) in a worker, looks once at the whole photo and six times close to the figure, and averages. `photo.ts` has a simple fallback and the shrinking. They are stored in `photo` with a small copy, served by `/api/photo/[id]` after an access check.
- The login key is `BETTER_AUTH_SECRET`, or is derived from `DATABASE_URL` when that is not set (changing the database password then logs everyone out).
- `DATABASE_URL` comes from the Neon integration in Vercel. Never print or copy it.
- `/reports` is for people in `ADMIN_EMAILS` whose email is verified.
- Not built: password reset by email (needs an email service), naming a figure from its photo.

Commits: always authored as the owner, `Nafis Iqbal Neloy <162834266+nafisiqbalneloy@users.noreply.github.com>`, with no Claude co-author line (owner asked).
