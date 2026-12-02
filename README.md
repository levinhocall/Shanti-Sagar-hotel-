# Shanti Sagar Pure Veg · Immersive 3D preview

A commercially oriented preview for Shanti Sagar Pure Veg on Camp Road, Ulhasnagar. A shared 3D renderer takes the cover from a close-up to a wide thali shot as the visitor scrolls, then serves the exploded thali, signature dishes and dining room. The cover keeps a photographic fallback for reduced motion, data saving, or unavailable WebGL. The page also provides photographic fallbacks, verified business links and native menu controls.

[Immersive implementation](docs/IMMERSIVE-3D.md) · [Existing Cloudflare Worker](https://shanti-sagar-hotel.meetatiwari47.workers.dev) · [Asset manifest](docs/v5-assets.md) · [Business sources](docs/v5-business-sources.md)

## Local development and verification

Use Node.js 24. Run `npm ci` and `npm run dev` to develop locally.

```sh
npm ci
npm run typecheck
npm run lint
npm run build
npx playwright install --with-deps chromium webkit
PLAYWRIGHT_WEBKIT=1 npm run test:prod
```

The production build writes static HTML, responsive art, locally served fonts and the interactive app to `dist/`. The homepage includes an HTML cover and an accessible menu, ordering, phone and directions fallback for visitors with scripting disabled. Production tests serve that output.

## Source guide

- `src/components/` contains the cover, plate sequence, dish explorer, table, hospitality sections and native dialogs. The development chef rig lives in the puppet subdirectory.
- `src/data/` holds restaurant contacts, menu examples, asset references and story chapters.
- `src/hooks/` coordinates native scroll effects, rendering tiers and browser history.
- `src/styles/` contains design tokens and section styles. The conveyor UI lives in `components/ui/`.
- `public/licenses/` contains public image credits and font licences. The hero and dining-table photographs are generated concept artwork. Restaurant listings supply the business facts. The menu examples carry no official recipes or prices.
- The chef is available for local rig calibration pending a licensed character asset. The [rig guide](docs/puppet-rig.md) documents the licensed model dependency, validator and local calibration workflow.

The Visit section opens Google Maps externally; it does not require an embedded frame or changes to the Content Security Policy.

## Production

The existing `shanti-sagar-hotel` Worker serves `dist/`. GitHub Actions checks feature branches and pull requests, including a Wrangler dry run. Production promotion follows review and approval through the existing Cloudflare connection. A green check or successful dry run only verifies the build.

After the approved main revision deploys, use its **full merge commit SHA** to check the public release marker, menu, map-related navigation, gallery and 3D experience.

```sh
node scripts/verify-public.mjs https://shanti-sagar-hotel.meetatiwari47.workers.dev FULL_MAIN_COMMIT_SHA
```
