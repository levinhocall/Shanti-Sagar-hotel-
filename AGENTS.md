# Shanti Sagar Pure Veg — project instructions

The global `~/.config/opencode/AGENTS.md` applies. This file adds repository
facts and invariants. Read `README.md` and the relevant `docs/` file before
changing behaviour.

## What this is

A cinematic restaurant site: React 18 + TypeScript + Vite 6 + Tailwind CSS 4,
with React Three Fiber / three.js as progressive enhancement. It is a static
build deployed as a Cloudflare Worker (`shanti-sagar-hotel`); there is no
application backend, database or auth layer.

## Commands

Use Node.js 22+ and the existing `package-lock.json` (npm, not pnpm).

```sh
npm ci
npm run dev                 # Vite dev server
npm run verify              # typecheck + lint + headers + assets + node tests + build
npm run test                # Playwright (desktop + Pixel 7)
PLAYWRIGHT_PRODUCTION=1 npm run test:prod
npm run typecheck
npm run lint
npm run build
npm run headers:check
npm run assets:check -- --strict
```

Browser tests need Chromium (and WebKit only when `PLAYWRIGHT_WEBKIT=1`).
`npm run verify` is the minimum gate before claiming work is complete; run the
browser suite too when UI, motion, 3D or layout changed.

## Architecture map

- `src/components/` — page sections, dialogs, lightbox, navigation.
- `src/components/chef/` — procedural 3D host and state machine.
- `src/three/` — shared R3F scene, quality detection, device profile.
- `src/data/restaurantData.ts` — business facts and typed image variants.
- `src/types.ts` — `ResponsiveImage`, `DishItem`, `GalleryItem` contracts.
- `src/styles/` — design tokens, layout, reduced-motion rules.
- `security/headers.config.mjs` — single source of truth for CSP/HSTS/cache.
- `scripts/` — header generation, asset validation, public smoke test.
- `tests/` — Playwright specs and Node regression tests.
- `archive/` — provenance only; never deploy it.

## Hard invariants

1. **Demo is `noindex`.** A normal build must keep `robots.txt: Disallow: /` and
   `<meta name="robots" content="noindex,follow">`. Production mode is opt-in
   only with `VITE_SITE_MODE=production` **and** an authorised `VITE_SITE_URL`.
   Never enable production mode to make an SEO score pass.
2. **No invented business facts.** Hours, prices, ratings, ingredients,
   allergens and reviews come only from `src/data/restaurantData.ts` or the
   cited public listings. Omit unknown values rather than guessing.
3. **The hero photograph is the LCP element.** Do not replace it with WebGL or
   delay it behind 3D. The 3D thali mounts only on capable desktops after the
   page settles and unmounts when the hero leaves the viewport.
4. **Every 3D feature needs a fallback.** The site must remain usable with no
   WebGL: photographic/illustrated fallbacks, no layout shift, no blocked
   interaction. Gate quality with `src/three/quality.ts`.
5. **Security headers are generated, not hand-edited.** Change
   `security/headers.config.mjs`, then run `npm run headers:generate`; commit
   both `public/_headers` and `vercel.json`. `npm run headers:check` must pass.
   Keep the Google Maps `frame-src` allow-list narrow and
   `frame-ancestors 'none'`.
6. **Assets are validated.** New images must use the typed responsive variants,
   explicit dimensions and approved licences; update `docs/ASSET-LICENSES.md`.
   Run `npm run assets:check -- --strict`.
7. **Accessibility is part of the design.** Dialogs trap and restore focus,
   Escape/backdrop close, controls are labelled, motion respects
   `prefers-reduced-motion`, and the page works keyboard-only.
8. **Do not touch the Cloudflare Worker or production branch** unless the task
   explicitly authorises deployment. Never deploy with owner credentials from a
   coding session. The Worker serves `dist/`; preserve its existing name.
9. **GitHub Actions are pinned and least-privilege.** Keep full commit SHAs for
   `uses:` and read-only default permissions. Do not add `pull_request_target`
   with fork code or interpolate untrusted input into `run:`.
10. **Preserve provenance.** Do not delete `archive/` or licence files. Do not
    rewrite unrelated user changes in the working tree.

## Visual and content direction

Warm, editorial, premium South Indian restaurant. Photography-first, generous
whitespace, restrained motion, no generic SaaS gradients or AI-slop layouts.
Typography and colours come from the existing design tokens; extend them rather
than introducing a parallel palette. Copy is concise, specific and never
overclaims ("pure veg", "since …", "best in …") without a source.

## Deployment

Cloudflare Worker: build with `npm run build`, deploy with `npx wrangler deploy`
only when authorised. After a deploy, run:

```sh
node scripts/verify-public.mjs https://shanti-sagar-hotel.meetatiwari47.workers.dev <FULL_COMMIT_SHA>
```

It checks `/release.json`, security headers/CSP and the public homepage. Vercel
config is generated from the same headers source; keep both hosts in sync.
