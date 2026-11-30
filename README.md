# chennaiappguy.me

Personal site for Chennai App Guy, built with [Astro](https://astro.build) and hosted on Cloudflare Workers.

Right now the home page is a coming soon page. The full site (work, services, about, contact) is already built in `src/pages/` as `_*.astro` files, which Astro skips.

## Commands

```sh
npm install
npm run dev      # local preview at http://localhost:4321
npm run deploy   # build and publish to Cloudflare
```

## Launching the full site

1. Delete `src/pages/index.astro` (the coming soon page).
2. Rename `_index.astro`, `_work.astro`, `_services.astro`, `_about.astro` and `_contact.astro` to drop the leading `_`.
3. Edit your details in `src/data/site.js`.
