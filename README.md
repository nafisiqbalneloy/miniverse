<div align="center">

<img src="src/app/icon.svg" alt="MiniVerse logo" width="72" />

# MiniVerse

**Glass cases for your minifigures.**

[**Open the live site**](https://miniverse-cases.vercel.app)

<img src="docs/screenshots/landing.webp" alt="The front page with a glass case full of figures" width="100%" />

</div>

## What you can do

- **Upload photos.** Choose one or many. Drag a box around the figure and the site cuts out a plain background. You can also crop a photo that is already in a case.
- **Build glass cases.** One for each theme, or one big one. Pick a backdrop such as a city, a castle or space, drag the figures where you want them, and turn on night mode to see the cases glow. Big cases have search and sorting.
- **Track prices.** Each figure has a price tag. Your dashboard shows what you spent, in total and per case. Only you see the total, and visitors see price tags only if you turn them on for a case.
- **Visit others.** Anyone can look at open collections, without an account. Members can like figures and add friends.
- **Stay in control.** Close your collection, block or report someone, or delete your account.

<img src="docs/screenshots/case.webp" alt="A Marvel case at night with a city behind the figures" width="100%" />

## Built with

[Next.js](https://nextjs.org), React and TypeScript, [Tailwind CSS](https://tailwindcss.com), [Better Auth](https://better-auth.com) for login, [Neon](https://neon.com) Postgres for data and photos, and [Vercel](https://vercel.com) for hosting.

## Run it on your computer

You need [Node.js](https://nodejs.org) 22 and a Postgres database. A free Neon one works.

```bash
git clone https://github.com/nafisiqbalneloy/miniverse.git
cd miniverse
npm install
cp .env.example .env.local        # then fill in DATABASE_URL
node --env-file=.env.local scripts/migrate.mjs
npm run dev
```

Open http://localhost:3000. Other commands: `npm test`, `npm run lint`, `npm run typecheck`, `npm run format`, `npm run build`.

## Turn on Google login

1. In the [Google Cloud console](https://console.cloud.google.com/), make a project and set up the consent screen as an **External** app.
2. Create an OAuth client of type **Web application**.
3. Under **Authorized redirect URIs**, add both:
   - `https://miniverse-cases.vercel.app/api/auth/callback/google`
   - `http://localhost:3000/api/auth/callback/google`
4. In Vercel, open the project's environment variables and add `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`. Add `ADMIN_EMAILS` with your own email to read reports at `/reports`.
5. Deploy again. Publish the consent screen when you want people outside your test list to log in.

Google login works on the addresses above, not on Vercel preview links.

## Where things are

```
db/schema.sql        the database tables, safe to run again
public/figures/      our own example characters
src/app/             one folder for each page
src/components/      the glass case, upload window, buttons and forms
src/lib/photo.ts     cuts out the background, in the browser
src/lib/server/
  auth.ts            login
  data.ts            reading data, with the privacy rules
  actions.ts         changing data, with the ownership checks
```

## Coming later

- [ ] Better background removal for busy photos
- [ ] Password reset by email
- [ ] Take a photo and find out which figure it is

## Good to know

MiniVerse is an independent project by [Nafis Iqbal Neloy](https://github.com/nafisiqbalneloy). LEGO® is a trademark of the LEGO Group of companies, which does not sponsor, authorize or endorse this site.
