# Shanti Sagar Pure Veg · Cinematic V5

An independent restaurant website concept for Shanti Sagar Pure Veg on Camp Road in Ulhasnagar. The Art of Indian Dining pairs a photographic thali cover with a native-scroll culinary sequence, a dish inspector and an interactive brassware study.

[Existing Cloudflare Worker](https://shanti-sagar-hotel.meetatiwari47.workers.dev) · [Implementation and audit](docs/CINEMATIC-V5.md) · [Asset manifest](docs/v5-assets.md) · [Business sources](docs/v5-business-sources.md) · [Browser evidence](docs/v5-qa/)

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

- `src/components/` contains the cover, plate sequence, dish explorer, table, hospitality sections and native dialogs. The illustrated host and local calibration rig have dedicated subdirectories.
- `src/data/` holds restaurant contacts, menu examples, asset references and story chapters.
- `src/hooks/` coordinates native scroll effects, rendering tiers and browser history.
- `src/styles/` contains design tokens and section styles. The conveyor UI lives in `components/ui/`.
- `public/licenses/` contains public image credits and font licences. The hero and dining-table photographs are generated concept artwork. Restaurant listings supply the business facts. The menu examples carry no official recipes or prices.
- The public character uses the existing illustrations. The [rig guide](docs/puppet-rig.md) documents the licensed model dependency, validator and local calibration workflow.

## Production

The existing `shanti-sagar-hotel` Worker serves `dist/`. GitHub Actions checks feature branches and pull requests, including a Wrangler dry run. Production promotion follows review and approval through the existing Cloudflare connection. A green check or successful dry run only verifies the build.

After the approved main revision deploys, use its **full merge commit SHA** to check the public release marker, menu, map-related navigation, gallery and 3D experience.

```sh
node scripts/verify-public.mjs https://shanti-sagar-hotel.meetatiwari47.workers.dev FULL_MAIN_COMMIT_SHA
```
