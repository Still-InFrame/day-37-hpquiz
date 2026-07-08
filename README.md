# Hogwarts Quiz

**Live:** https://hpquiz.100dayaichallenge.com

![Hogwarts Quiz — test your wizarding knowledge](./public/hero.png)

<sub>Above: a product-concept mockup — an aspirational marketing render, not a literal screenshot of the app.</sub>

A fast, front-facing Harry Potter trivia quiz. Pick a category, race a 15-second timer through ten questions built live from real wizarding-world data, and earn your rank — from **Squib** all the way to **Order of Merlin, First Class**.

Built as **Day 37** of a [100-day AI build challenge](https://www.100dayaichallenge.com/share/savion) (one new app per day).

## What it does

- **Three categories** — Spells, Characters, or a Mixed round.
- **Eight question types**, all generated dynamically from live data: spell → effect, effect → incantation, portrait → name, house, wand wood, wand core, blood status, nickname, and film actor.
- **Beat the clock** — 15 seconds per question, with instant right/wrong feedback.
- **Shareable result** — a themed wizarding rank you can share via the native share sheet or a copied link.

## How it works

The quiz data comes from the free [HP-API](https://hp-api.onrender.com). Because that API sleeps on a free host and can cold-start slowly, the data is **baked into a local snapshot at build time** ([`scripts/build-data.mjs`](scripts/build-data.mjs) → [`data/`](data)) so the app loads instantly and works even when the API is asleep. Character portraits still load live from an always-on image CDN. Refresh the snapshot anytime with `npm run data`.

No accounts, no backend, no tracking — it's entirely client-side.

## Install

```bash
git clone https://github.com/Still-InFrame/day-37-hpquiz.git
cd day-37-hpquiz
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

## Stack

- [Next.js 16](https://nextjs.org) (App Router) + [React 19](https://react.dev)
- TypeScript
- [Tailwind CSS v4](https://tailwindcss.com)
- Data: [HP-API](https://hp-api.onrender.com)

---

A fan project — not affiliated with Warner Bros. or J.K. Rowling. More builds: [100dayaichallenge.com/share/savion](https://www.100dayaichallenge.com/share/savion).
