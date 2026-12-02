# Shanti Sagar Pure Veg · Cinematic V4

[Existing Cloudflare Worker](https://shanti-sagar-hotel.meetatiwari47.workers.dev)

This independent restaurant concept is a React, TypeScript, Vite and Tailwind
site. The food explorer, gallery, still life and visit sections are usable
without WebGL. The 3D table and host are progressive enhancements with a
photographic or illustrated fallback.

## What is in the site

- **Food explorer** — filterable sample menu, dish dialog, keyboard focus
  preservation, Escape/backdrop close and focus trapping.
- **Gallery** — typed responsive image variants and an accessible lightbox.
- **3D table** — a centralised React Three Fiber scene in `src/three/`, loaded
  lazily and integrated into the table section. It starts automatically on
  capable desktop devices and stays behind an explicit control on low-tier
  phones. The still-life photograph remains the fallback.
- **3D host** — a clearly labelled stylised, procedural chef character built
  from primitives in `src/components/chef/`. There is no rigged GLB asset in
  the repository, so the site does not claim a photorealistic or GLB-based
  character. Devices without WebGL use the existing illustrated mascot.
- **Hero** — the photograph remains the LCP element. The decorative 3D thali
  mounts only on high-tier desktop devices after the page settles and unmounts
  when the hero leaves the viewport.
- **Visit section** — a Google Maps iframe is requested only when the visitor
  activates the map. The CSP allows only `https://www.google.com` and
  `https://maps.google.com` as frame origins.

## Build and verify

Use Node.js 22 or newer.

```sh
npm ci
npm run typecheck
npm run lint
npm run headers:check
npm run assets:check -- --strict
npm run test:node
npm run build
```

`npm run verify` runs the whole static gate. The browser suite is separate:

```sh
npx playwright install --with-deps chromium webkit
PLAYWRIGHT_WEBKIT=1 npm run test:prod
```

The [V3 Quality Gate](.github/workflows/v3-ci.yml) runs typecheck, ESLint,
header drift, asset integrity, Node regression tests, a production dependency
audit, the production build, `wrangler deploy --dry-run` and the Playwright
suite. Actions are pinned to full commit SHAs, the workflow token is read-only
and duplicate runs are cancelled.

`repair-lockfile.yml` is manual-only. It regenerates the lockfile and opens a
pull request; it never pushes to `main`.

## Demo and authorised production SEO

The default build is a **demo** and is intentionally `noindex`:

```sh
npm run build
# dist/robots.txt: Disallow: /
# dist/index.html: <meta name="robots" content="noindex,follow">
```

An authorised production build is opt-in and requires an explicit site URL:

```sh
VITE_SITE_MODE=production \
VITE_SITE_URL=https://your-authorised-domain.example \
npm run build
```

Production mode removes the `noindex` meta, adds canonical/Open Graph/Twitter
metadata and `Restaurant` JSON-LD, and emits `robots.txt` plus `sitemap.xml`.
Business facts come from `src/data/restaurantData.ts`; unknown values such as
hours, prices and ratings are omitted rather than invented. Do not enable
production mode until the owner has authorised the domain and listing data.

## Security headers

`security/headers.config.mjs` is the single source of truth for the CSP,
HSTS, frame protection, Permissions-Policy and cache rules. Generate both host
configurations from it:

```sh
npm run headers:generate
npm run headers:check
```

The generated files are `public/_headers` (Cloudflare Workers) and
`vercel.json` (Vercel). Both include the restrictive Google Maps `frame-src`
allow-list and `frame-ancestors 'none'`.

## Source layout

- `src/components/` — page sections and accessible dialogs.
- `src/three/` — shared 3D scene, quality detection and device profile.
- `src/components/chef/` — procedural 3D host and its state machine.
- `src/data/restaurantData.ts` — business data and explicit image variants.
- `src/types.ts` — `ResponsiveImage`, `DishItem`, `GalleryItem` contracts.
- `src/styles/` — design tokens, layout and reduced-motion rules.
- `scripts/` — header generation, asset validation, public smoke test.
- `tests/` — Playwright browser suite and Node regression tests.
- `archive/` — unused images and licences kept for provenance, not deployed.

## Public listings and sample content

[Zomato](https://www.zomato.com/mumbai/shanti-sagar-pure-veg-ulhasnagar-thane)
lists the restaurant’s Camp Road address and cuisine categories.
[District](https://www.district.in/dining/mumbai/shanti-sagar-pure-veg-ulhasnagar-thane)
corroborates the location and provides a live destination for posted hours.
External listing links handle reviews and ordering. The demo does not process
orders or collect contact details. The public landline and alternate listing
are documented in the [editorial audit](docs/editorial-audit.md).

The hero, featured food stories and dining table use illustrative Wikimedia
Commons and Unsplash photography. The 3D food textures are clearly disclosed
concept art. See the [asset credits](docs/ASSET-LICENSES.md), the
[concept art manifest](docs/v4-food-assets.md) and the
[3D architecture notes](docs/3D-ARCHITECTURE.md). The sample menu makes no
official price, ingredient or allergen claims.

## Cloudflare release verification

Preserve the connected production branch and existing `shanti-sagar-hotel`
Worker. The Worker configuration serves `dist/`. Build with `npm run build`
and deploy with `npx wrangler deploy` through the existing Cloudflare setup.

After the production deploy completes, check the exact deployed revision and
run the public browser smoke test:

```sh
node scripts/verify-public.mjs \
  https://shanti-sagar-hotel.meetatiwari47.workers.dev \
  FULL_MAIN_COMMIT_SHA
```

The script compares `/release.json` with the expected commit, asserts the CSP
`frame-src` allow-list and security headers, then tests the public homepage.
Deployment is not performed by this repository session; see
[the remediation report](docs/MASTER_REMEDIATION.md) for what was verified
locally and what still requires owner credentials.
