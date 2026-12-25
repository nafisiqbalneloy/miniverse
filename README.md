# MiniVerse

A home for minifigure collectors. Put your figures on a shelf with your own photos, see what each series is missing, visit other collectors' windows, make film scenes and swap figures.

Live: https://miniverse-amber.vercel.app

Built with Next.js (App Router), TypeScript, Tailwind, Better Auth (login), Neon Postgres (data and photos) and Vercel (hosting). Free plans only.

## What it does

- Sign up and log in with email and a password.
- Add, edit and remove figures with a photo, status, condition, price and a story. You choose if others see the price.
- Make your own series (any name, any total) and see how many are left to find.
- The street: every collector has a window. Light a lamp, knock to become friends, leave a note.
- Scenes: stage your own figures in front of a backdrop.
- Swaps: offer one of yours for one of theirs. When they agree, the figures change shelves.
- Settings: profile, username, currency, close your window, delete your account.

## Run it on your computer

You need Node.js 20 or newer and a Postgres database (a free Neon one is fine).

```bash
npm install
cp .env.example .env.local     # then fill in DATABASE_URL
node --env-file=.env.local scripts/migrate.mjs   # makes the tables
npm run dev                    # opens on http://localhost:3000
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the site locally |
| `npm run lint` | Check code style |
| `npm run typecheck` | Check types |
| `npm test` | Run the tests |
| `npm run build` | Make the tables, then the production build |

Never commit `.env.local`. Only `.env.example` is tracked.

## How it goes live

1. You push to the `main` branch on GitHub.
2. Vercel sees the push and builds the site. The build first runs `db/schema.sql`, so new tables appear by themselves.
3. Neon holds the data. Its Vercel integration gives the site `DATABASE_URL`, so nobody has to copy a key.

## How it is organised

```
db/schema.sql        the tables
src/app              pages, login route, photo route
src/components       screens and parts
src/lib/store.tsx    what the screens read and change (shows a change at once, then saves it)
src/lib/server       runs only on the server:
  auth.ts              login
  world.ts             everything that is read, with the privacy rules
  actions.ts           everything that is changed, with the ownership checks
src/lib/identify     later: AI figure identification (not built yet)
```

Security notes: `world.ts` is the only place figures leave the database. Private prices and notes go only to their owner, and a closed window sends only the collector's name and profile. Every action checks who is asking and what they own.

Not there yet: password reset by email, Google login, tools for reporting or blocking people.

## Not affiliated

MiniVerse is an independent collector tool. It is not affiliated with or endorsed by any toy brand.
