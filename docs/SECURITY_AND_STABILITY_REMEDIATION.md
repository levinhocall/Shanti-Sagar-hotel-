# Security & stability remediation

- Baseline: `main @ 6e6faf90f49f28c9ee9f4cc242151831a91f8266`
- Working branch: `remediation/master-delivery`
- Verification policy: no test result is claimed without a real run. Items that
  could not be executed in this environment are marked **not executed** with
  the reason.

## P1 — lockfile repair workflow pushed straight to `main`

- **Finding:** `repair-lockfile.yml` committed `package-lock.json` directly to
  `main`, used `persist-credentials: true`, tag-pinned actions and had no
  concurrency, recursion or duplicate-PR guard.
- **Fix:** the workflow is now manual-only. It regenerates the lockfile, runs a
  clean `npm ci`, creates a branch and opens a pull request with `gh pr create`.
  It uses `persist-credentials: false`, a concurrency group, a bot recursion
  guard and an existing-PR guard. It never pushes to `main`.
- **Status:** implemented; the workflow itself cannot be dispatched without
  GitHub credentials in this environment.

## P1 — CI actions referenced mutable tags

- **Fix:** all third-party actions are pinned to full commit SHAs:
  - `actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683` (v4.2.2)
  - `actions/setup-node@49933ea5288caeca8642d1e84afbd3f7d6820020` (v4.4.0)
  - `actions/upload-artifact@ea165f8d65b6e75b540449e92b4886f43607fa02` (v4.6.2)
  - `actions/dependency-review-action@56339e523c0409420f6c2c9a2f4292bbb3c07dd3` (v4.8.0)
- The quality workflow is read-only (`contents: read`), cancels duplicate runs
  and does not persist checkout credentials.
- **Status:** verified locally by `tests/node/workflows.test.mjs`.

## P1 — no consistent security headers

- **Finding:** Workers and Vercel had separate, stale header copies. The CSP
  omitted `frame-src`, so the Google Maps iframe was blocked.
- **Fix:** `security/headers.config.mjs` is the single source of truth.
  `scripts/generate-headers.mjs` writes `public/_headers` and `vercel.json` and
  supports `--check` for CI drift detection.
- Headers include CSP, `X-Content-Type-Options: nosniff`,
  `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`,
  HSTS `max-age=31536000; includeSubDomains` (no preload) and a restrictive
  Permissions-Policy.
- CSP allows only `https://www.google.com` and `https://maps.google.com` in
  `frame-src`; there is no wildcard. `style-src 'unsafe-inline'` and
  `img-src data:` remain documented exceptions for Motion inline styles and
  inline image data.
- Cache rules: `/assets/*` immutable for one year, `index.html` revalidated.
- **Status:** generated files and drift check verified locally. Live response
  headers require the next deployment.

## P1 — production dependency audit

- **Finding at baseline:** 4 dev-only advisories (`cross-spawn` critical,
  `ws` high, plus the `wrangler`/`miniflare` chain). Production dependencies
  were already clean.
- **Fix:** added `overrides` for `cross-spawn ^7.1.2` and `ws ^8.23.1`, upgraded
  `wrangler` to `^4.170.0`, regenerated `package-lock.json`.
- **Status:** `npm audit` reports **0 vulnerabilities** (full tree and
  `--omit=dev`). Verified in this session.

## P2 — explorer history and focus traps

- **Finding:** async `history.back()` without a closing guard could pop an extra
  entry; repeated `open()` calls stacked history entries.
- **Fix:** `closing` ref reset on `popstate`/`hashchange`; panel switches and
  reopen-while-open use `replaceState`; focus is restored after close; Escape,
  backdrop close and focus trapping remain covered by Playwright tests.

## P2 — invented image URLs

- **Finding:** `item.src.replace('.webp', '-900.webp')` derived URLs that may
  not exist.
- **Fix:** `ResponsiveImage` now has explicit `src`, `thumb`, `card`, `large`,
  `mobile`, `desktop`, `fallback`, `alt`, `width` and `height` fields. No
  filename-based URL derivation remains in the data or dialogs.
- **Status:** verified by typecheck and the strict asset validator.

## P2 — texture mutation during render

- **Fix:** texture configuration (`colorSpace`, clamped anisotropy,
  `needsUpdate`) moved into `useEffect` in `src/three/ThaliScene.tsx`.
  Context-loss handling is retained.

## P2 — unused and missing asset references

- **Finding:** unused originals and concept frames shipped in `public/`, while
  some dynamic references were not declared.
- **Fix:** added `scripts/validate-assets.mjs` (strict mode), declared dynamic
  mascot/table patterns explicitly, moved unused images and the unused
  Cormorant licence to `archive/`, and kept only 34 deployed images.
- **Status:** `node scripts/validate-assets.mjs --strict` reports
  `Asset manifest is clean.` and is part of the Node tests and CI.

## P2 — accessibility

- Hindi host lines now carry `lang="hi"`.
- The live region is a persistent visually hidden `<p aria-live="polite">`
  separate from the interactive dock, so controls are not re-announced.
- Explorer dialog keeps detail components mounted, resets tab/image state on
  dish change, preserves focus and traps it, closes on Escape and backdrop.
- Reduced motion disables auto-rotation, parallax, steam and automatic 3D
  upgrades.
- `.sr-only` utility added to the design tokens.

## P2 — SEO modes

- Demo builds remain `noindex` and emit `Disallow: /`.
- Authorised production builds (`VITE_SITE_MODE=production` plus
  `VITE_SITE_URL`) remove `noindex`, add canonical/Open Graph/Twitter metadata
  and `Restaurant` JSON-LD, and emit `robots.txt` plus `sitemap.xml`.
- Unknown business facts are omitted rather than invented.
- **Status:** both demo and production builds were executed locally and their
  output inspected.

## P3 — packaging script wrote outside the repository

- **Fix:** `--output-dir` defaults inside the repository; timestamped unique
  names; `--force` opt-in; excludes `node_modules`, `.git`, `.env*`, caches,
  preview screenshots and nested archives; ZIP integrity verification retained.

## Verification performed in this session

| Check | Result |
| --- | --- |
| `tsc --noEmit -p tsconfig.app.json` | pass |
| `tsc --noEmit -p tsconfig.node.json` | pass |
| `eslint src` and `eslint scripts vite.config.ts tests` | pass |
| `npm audit` (full and `--omit=dev`) | 0 vulnerabilities |
| `node --test tests/node` | 6/6 pass |
| `node scripts/generate-headers.mjs --check` | pass |
| `node scripts/validate-assets.mjs --strict` | clean |
| `vite build` (demo) | pass; `noindex`, `Disallow: /` |
| `vite build` (production mode) | pass; canonical, OG/Twitter, JSON-LD, sitemap |
| Playwright browser suite | **not executed** — Android/aarch64 host, browsers not installed |
| GitHub push/PR | **not executed** — `gh` not authenticated, no token |
| Cloudflare/Vercel deploy | **not executed** — owner credentials and authorisation unavailable |
| Realistic rigged GLB chef | **not implemented** — no GLB or Blender tooling in the repository |

## Manual steps (admin only)

1. Protect `main`: require a pull request, approval and the required
   `Build and browser checks` check; block force pushes and deletions.
2. Set Actions default token permissions to read-only.
3. Enable Dependabot alerts and security updates.
4. Authorise the production domain and listing facts before setting
   `VITE_SITE_MODE=production`.
5. Deploy from the reviewed branch, then run `scripts/verify-public.mjs` with
   the deployed commit SHA.

## Remaining risks

- The browser suite and axe checks must run in CI or on a supported host before
  claiming WCAG 2.2 AA conformance. Static review alone is not a conformance
  claim.
- Live CSP/HSTS/Google Maps behaviour depends on the next deployment.
- The 3D chef is stylised and procedural; it is not a production character
  asset.
