<div align="center">

<img src="src/app/icon.svg" alt="MiniVerse logo" width="72" />

# MiniVerse

**A home for small heroes.**<br />
Show your minifigs, finish your series and swap with other collectors.

[**Open the live site**](https://miniverse-amber.vercel.app)

![Next.js](https://img.shields.io/badge/Next.js_16-0b1f6b?logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-1f5bff?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-0e86b8?logo=tailwindcss&logoColor=white)
![Postgres](https://img.shields.io/badge/Neon_Postgres-0c6f8f?logo=postgresql&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-ffd52e?logo=vercel&logoColor=black)

<img src="docs/screenshots/landing.webp" alt="The landing page: a brick-built headline and a 3D figure in a tiger mask" width="100%" />

</div>

## What is it?

MiniVerse is a website for people who collect minifigures. You put your figures on a shelf with your own photos, see which ones are missing, and visit other collectors.

It is not a photo feed. The whole community is **a street at night**, and every collector has a lit window on it.

| Other sites have | MiniVerse has                          |
| ---------------- | -------------------------------------- |
| A feed           | A street of windows to walk past       |
| Likes            | Lamps you light at a window            |
| Friend requests  | Knocking on the door                   |
| Comments         | Notes stuck on the glass               |
| Posts            | Film scenes made with your own figures |

## A look inside

|                                                                                                                                                                       |                                                                                                                                                           |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| <img src="docs/screenshots/dashboard.webp" alt="Home page with the newest figures on a shelf" /><br />**Home.** Your newest figures, your series and what you spent.  | <img src="docs/screenshots/street.webp" alt="A street where each collector has a lit window" /><br />**The street.** Walk past other collectors' windows. |
| <img src="docs/screenshots/collection.webp" alt="Collection page with search and filters" /><br />**Collection.** Search, filter and sort everything you own or want. | <img src="docs/screenshots/series.webp" alt="Two series, with missing figures shown as shadows" /><br />**Series.** Shadows are the ones you still need.  |
| <img src="docs/screenshots/scenes.webp" alt="Scene maker with a figure in front of a sunset" /><br />**Scenes.** Drag your figures in front of a backdrop.            | <img src="docs/screenshots/swap.webp" alt="A swap offer between two collectors" /><br />**Swaps.** When both agree, the figures change shelves.           |

<sub>The people and figures in these pictures are examples. The characters are our own designs.</sub>

## What you can do

- **Shelf:** add figures with a photo, condition, price and a story. Mark them owned, wanted or for trade.
- **Series:** make your own with any name and any total.
- **Privacy:** a price is hidden until you choose to show it, and your story for a figure is only for you. You can close your whole window too.
- **Community:** light lamps, knock, leave notes, make scenes and offer swaps.
- **Account:** change your name, username and currency, or delete everything.

## Built with

| Part            | Tool                                                                   |
| --------------- | ---------------------------------------------------------------------- |
| Website         | [Next.js](https://nextjs.org), React, TypeScript                       |
| Look            | [Tailwind CSS](https://tailwindcss.com), Pixelify Sans and Rubik fonts |
| 3D figures      | [three.js](https://threejs.org)                                        |
| Login           | [Better Auth](https://better-auth.com)                                 |
| Data and photos | [Neon](https://neon.com) Postgres                                      |
| Hosting         | [Vercel](https://vercel.com)                                           |

## Run it on your computer

You need [Node.js](https://nodejs.org) 22 and a Postgres database. A free Neon one works.

**1. Get the code**

```bash
git clone https://github.com/nafisiqbalneloy/miniverse.git
cd miniverse
npm install
```

**2. Add your database address**

```bash
cp .env.example .env.local
```

Open `.env.local` and fill in `DATABASE_URL`. This file is private, and git ignores it.

**3. Make the tables and start**

```bash
node --env-file=.env.local scripts/migrate.mjs
npm run dev
```

Now open http://localhost:3000.

<details>
<summary>All commands</summary>

| Command             | What it does                           |
| ------------------- | -------------------------------------- |
| `npm run dev`       | Starts the site on your computer       |
| `npm run build`     | Makes the tables, then builds the site |
| `npm run lint`      | Looks for mistakes in the code         |
| `npm run format`    | Makes all code look tidy               |
| `npm run typecheck` | Checks the types                       |
| `npm test`          | Runs the tests                         |

</details>

## How it works

```mermaid
flowchart LR
  A[Your browser] -->|opens a page| B[Next.js on Vercel]
  B -->|reads and saves| C[(Neon Postgres)]
  D[GitHub main branch] -->|every push| B
```

1. You change something, like adding a figure. The screen shows it at once.
2. The server checks who you are and what you own, then saves it in the database.
3. If saving fails, the change is taken back and you see a message.

When new code reaches the `main` branch, Vercel puts it live by itself.

## Where things are

```
db/schema.sql          the database tables
docs/screenshots/      pictures for this page
public/figures/        ready-made pictures of the 3D figures
scripts/               makes the tables, draws the figures
src/
  app/                 pages, login route and photo route
  components/
    screens/           one file for each screen
    app/               menu and shared parts
    figure/            the shelf and the 3D figure
    street/  scene/    windows and film scenes
    ui/                buttons, inputs, dialogs
  lib/
    store.tsx          what the screens read and change
    figure/            how the 3D figures are built
    server/            runs only on the server
      auth.ts          login
      world.ts         reading data, with the privacy rules
      actions.ts       changing data, with the ownership checks
```

## Coming later

- [ ] Password reset by email
- [ ] Log in with Google
- [ ] Report or block someone
- [ ] Take a photo and find out which figure it is

## Good to know

MiniVerse is an independent project by [Nafis Iqbal Neloy](https://github.com/nafisiqbalneloy). It is not connected to any toy brand.
