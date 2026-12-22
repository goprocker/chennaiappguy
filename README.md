# chennaiappguy.me

Personal site for Chennai App Guy, built with [Astro](https://astro.build) and hosted on Cloudflare Workers.

The home page (`src/pages/index.astro`) is drawn live with the 247 letters of the Tamil alphabet. The WebGL letter engine and every shape live in `src/scripts/letters.ts`.

Files in `src/pages/` that start with `_` are not published: the earlier film version (`_film-v1.astro`) and the older work, services, about and contact pages.

## Commands

```sh
npm install
npm run dev      # local preview at http://localhost:4321
npm run deploy   # build and publish to Cloudflare
```

## Editing

Your details and projects are in `src/data/site.js`. Projects with a `[bracketed]` title are placeholders. The home page hides its projects section until at least one has a real title.
