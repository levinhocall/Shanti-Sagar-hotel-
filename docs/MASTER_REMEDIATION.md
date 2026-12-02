# Master remediation, 3D upgrade and production delivery

Date: 2026-12-02
Baseline: `main @ 6e6faf90f49f28c9ee9f4cc242151831a91f8266`
Branch: `remediation/master-delivery`

## Executive summary

This change set remediates the security, stability, accessibility, asset,
performance and SEO findings from the audit, and upgrades the 3D experience
without breaking the existing restaurant identity or the no-WebGL experience.

The work is implemented in the repository. It is not only a plan:

- one source of truth for security headers, with generated Cloudflare and Vercel
  files and a drift check;
- full-SHA GitHub Actions pins, least-privilege permissions, concurrency and a
  pull-request-based lockfile repair;
- dependency overrides and upgrades that bring `npm audit` to zero;
- explicit typed image variants with no filename-based URL manipulation;
- a strict asset validator and an `archive/` for unused assets;
- a centralised 3D layer with quality tiers, inline table integration, a
  high-tier hero enhancement and a stylised procedural chef host;
- accessibility fixes for Hindi language metadata, live regions, focus,
  reduced motion and the explorer dialog;
- demo/production SEO modes with `noindex` preserved for the demo;
- Node regression tests, a browser/axe CI job and documentation.

The browser suite, GitHub push/PR and deployment could not be executed in this
Android session. They are reported as not executed, not as passed.

## Changes by area

### Security

- `security/headers.config.mjs` defines CSP, HSTS, frame protection,
  Permissions-Policy and cache rules once.
- `scripts/generate-headers.mjs` writes `public/_headers` and `vercel.json`,
  and `--check` fails on drift.
- CSP `frame-src` allows only the Google Maps origins, so the map can load
  without weakening the rest of the policy.
- `.github/workflows/repair-lockfile.yml` now opens a pull request instead of
  pushing to `main`.
- `.github/workflows/v3-ci.yml` pins actions to full SHAs, uses read-only
  permissions, cancels duplicate runs and adds dependency review.

### Dependencies

- `cross-spawn` override `^7.1.2`.
- `ws` override `^8.23.1`.
- `wrangler` `^4.170.0`.
- Lockfile regenerated. `npm audit` and `npm audit --omit=dev` both report
  zero vulnerabilities.

### Stability and correctness

- `ResponsiveImage`, `DishItem`, `GalleryItem` and `GalleryFrame` are explicit
  contracts in `src/types.ts`.
- `src/data/restaurantData.ts` lists real variants instead of deriving URLs.
- Explorer dialog keeps detail components mounted, resets state on dish change
  and preserves keyboard focus.
- Three.js texture configuration moved out of render into effects.
- Asset validator fails on missing references and, in strict mode, on unused
  deployed files.

### Accessibility

- `lang="hi"` on Hindi host copy.
- Persistent visually hidden live region, separate from the interactive dock.
- `.sr-only` utility added.
- Focus preservation and trapping, Escape/backdrop close and restored focus in
  the explorer.
- Reduced motion disables non-essential 3D motion and upgrades.
- 3D canvases are decorative/`aria-hidden`; equivalent text and controls remain
  in the DOM.

### 3D

- `src/three/quality.ts` centralises device detection and quality tiers.
- `src/three/ThaliScene.tsx` centralises the thali scene.
- `src/components/ThreeCanvas.tsx` is the lazy canvas wrapper.
- `src/components/TableExperience.tsx` integrates the model inline and keeps
  the photograph as fallback and manual option.
- `src/components/HeroThali.tsx` adds a high-tier decorative hero layer after
  the page settles and unmounts it out of view.
- `src/components/chef/ChefStage.tsx` and `ChefHost.tsx` add a clearly labelled
  stylised procedural host with a state machine and 2D fallback.

There is no rigged GLB chef asset in the repository. The implementation does not
pretend otherwise; see `docs/3D-ARCHITECTURE.md`.

### SEO

- Demo: `noindex,follow`, `Disallow: /`, no canonical.
- Production: canonical, Open Graph, Twitter, `Restaurant` JSON-LD,
  `robots.txt` and `sitemap.xml`, gated by `VITE_SITE_MODE=production` and an
  explicit `VITE_SITE_URL`.
- Unknown hours, prices and ratings are omitted.

### Assets

- 34 deployed images remain in `public/images/`.
- Unused originals, concept frames and the unused Cormorant licence moved to
  `archive/`.
- `scripts/validate-assets.mjs --strict` reports a clean manifest.
- Documentation updated for the new layout and licences.

## Verification results

Executed successfully in this session:

- `tsc --noEmit -p tsconfig.app.json`
- `tsc --noEmit -p tsconfig.node.json`
- ESLint on `src`, `scripts`, `vite.config.ts` and `tests`
- `npm audit` and `npm audit --omit=dev` → 0 vulnerabilities
- `node --test tests/node` → 6/6 pass
- `node scripts/generate-headers.mjs --check`
- `node scripts/validate-assets.mjs --strict`
- `vite build` (demo) → `noindex`, `Disallow: /`
- `vite build` (production mode) → canonical, OG/Twitter, JSON-LD, sitemap

Not executed:

- Playwright browser and axe suite: the Android/aarch64 host cannot run the
  installed browser binaries, and they are not installed here.
- GitHub push, pull request and required checks: `gh` is not authenticated and
  no token is available.
- Cloudflare/Vercel deployment and live-header verification: owner credentials
  and authorisation are unavailable.
- Realistic rigged GLB chef: no asset or 3D authoring tooling is present.

## Delivery notes

The repository changes are in the working tree on
`remediation/master-delivery`. A downloadable ZIP and reports are produced
alongside the repository in the device download directory. To ship:

1. Review the diff and run `npm run verify`.
2. Run the Playwright suite in CI or on a supported host.
3. Push the branch and open a pull request (do not push to `main`).
4. Deploy from the reviewed commit after owner authorisation.
5. Run `scripts/verify-public.mjs` against the deployed commit.
