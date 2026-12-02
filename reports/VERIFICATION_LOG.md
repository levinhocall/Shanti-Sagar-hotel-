# Verification log — 2026-12-02

Environment: Android/Termux-style host, Node `v26.13.1`, npm `12.2.3`.
Repository: `Shanti-Sagar-hotel-`, branch `remediation/master-delivery`,
baseline `6e6faf90f49f28c9ee9f4cc242151831a91f8266`.

## Commands executed and observed results

### TypeScript

```sh
node node_modules/typescript/bin/tsc --noEmit -p tsconfig.app.json
# exit 0

node node_modules/typescript/bin/tsc --noEmit -p tsconfig.node.json
# exit 0
```

### ESLint

```sh
node node_modules/eslint/bin/eslint.js src --max-warnings=0
# exit 0

node node_modules/eslint/bin/eslint.js scripts vite.config.ts tests --max-warnings=0
# exit 0
```

### Dependency audit

```sh
npm audit
# found 0 vulnerabilities

npm audit --omit=dev --audit-level=high
# found 0 vulnerabilities
```

Resolved versions checked directly:

```text
wrangler 4.170.0
cross-spawn 7.1.2
ws 8.23.1
```

### Lockfile consistency

```sh
npm ci --dry-run --ignore-scripts --no-audit --no-fund
# up to date in 4s
```

### Node regression tests

```sh
node --test tests/node
# tests 6
# pass 6
# fail 0
```

Covered:

- CSP has required directives and an explicit Google Maps `frame-src`.
- `public/_headers` and `vercel.json` are generated from one config.
- Every referenced image exists and every deployed image is referenced.
- Workflow actions are full-SHA pinned.
- No workflow pushes directly to `main` or persists credentials.
- The quality workflow is read-only and cancels duplicate runs.

### Security header drift

```sh
node scripts/generate-headers.mjs --check
# Security headers are in sync with security/headers.config.mjs
```

### Asset integrity

```sh
node scripts/validate-assets.mjs --strict
# Referenced images: 33
# Deployed images:   34
# Asset manifest is clean.
```

### Demo production build

```sh
rm -rf dist
node node_modules/vite/bin/vite.js build
# ✓ built in 1m 14s
```

Observed:

- `dist/robots.txt` → `User-agent: *` / `Disallow: /`
- `dist/index.html` → `<meta name="robots" content="noindex,follow" />`
- No `sitemap.xml` in demo mode.
- CSS `45.46 kB` / `13.78 kB` gzip.
- Main bundle `461.90 kB` / `148.64 kB` gzip.
- Three chunks: `three-core 364.74/98.77`, `three-renderer 332.21/81.23`,
  `react-three-fiber 136.83/44.91`.
- Lazy scene chunks: `ThreeCanvas 8.74/3.65`, `ChefStage 6.57/1.92`,
  `PuppetStage 12.37/5.12`.

### Authorised production-mode build

```sh
VITE_SITE_MODE=production VITE_SITE_URL=https://shanti-sagar.example \
  node node_modules/vite/bin/vite.js build --outDir dist-prod
# ✓ built in 37.98s
```

Observed:

- `rel="canonical" href="https://shanti-sagar.example/"`
- Exactly one `og:image`.
- No `robots` meta.
- `robots.txt` allows crawling and points to the sitemap.
- `sitemap.xml` emitted.
- `Restaurant` JSON-LD with the known address and telephone; no invented hours,
  prices or ratings.

`dist-prod` was removed after inspection.

## Final re-audit pass (same day, delivery commit `9c0666c`)

Re-ran every gate after the six fixes below; all passed:

```sh
node node_modules/typescript/bin/tsc --noEmit -p tsconfig.app.json   # pass
node node_modules/eslint/bin/eslint.js .                              # pass, 0 warnings
node scripts/generate-headers.mjs --check                             # in sync
node scripts/validate-assets.mjs --strict                             # clean
node --test tests/node                                                # 6/6
npm audit --audit-level=low                                           # 0 vulnerabilities
npm audit --omit=dev --audit-level=high                               # 0 vulnerabilities
node node_modules/vite/bin/vite.js build                              # pass
VITE_SITE_MODE=production VITE_SITE_URL=https://shanti-sagar-hotel.meetatiwari47.workers.dev \
  node node_modules/vite/bin/vite.js build --outDir dist-prod         # pass, removed after inspection
```

`npm run verify` is not runnable as one command here because npm's bin shims use
`#!/usr/bin/env node` and `/usr/bin/env` is absent in this image; each script
step was executed directly against the same entry point.

### Runtime checks in the in-app browser (384×697 and 1280×2323)

- 20 images, 0 broken, 0 missing `alt`; 0 unnamed controls; 0 duplicate IDs;
  0 dead anchors; 0 horizontal overflow; one `h1`; 9 sections.
- Console: 0 messages on the final build.
- Manrope loads as a file (`document.fonts.check` true); 0 `data:font` URLs.
- axe-core WCAG 2.0/2.1/2.2 A+AA on homepage, dish dialog, gallery lightbox,
  mobile navigation and conveyor menu: 0 site violations. The only finding is
  `meta-viewport`, injected by the in-app browser; the site's own meta is
  `width=device-width, initial-scale=1.0`.
- Dialog close paths (X, backdrop click, Escape, history Back), focus return,
  sticky close control after scrolling, URL cleanup and reopening: pass.
- Zomato listing/reviews/order and Google Maps search: HTTP 200.
- 3D: WebGL2 exists, but R3F's first frame never completes in this WebView, so
  the table correctly times out to "3D is unavailable" and the hero thali stays
  hidden behind the photograph. The fallback is verified; the 3D visuals are not.

### Defects fixed in the final pass

1. CSP blocked an inlined `data:font` subset — now a single Latin `woff2` file.
2. Dialog could stay open forever — native close now driven by an effect.
3. Dialog opened scrolled ~1,672 px — removed cross-container `layoutId`.
4. Close controls scrolled away on short screens — sticky dialog header.
5. Pressed "Conveyor view" chip at 1.08:1 — no background/colour transitions.
6. Host dismissal reset on view change — state lifted to `FoodExplorer`.
7. `usb=()` in Permissions-Policy logged "Unrecognized feature" — removed.
8. Chef gained blinking and articulated hands; still procedural, no GLB claimed.

## Not executed

| Check | Reason |
| --- | --- |
| Playwright browser suite | Android/aarch64 host; browser binaries not installed |
| Lighthouse | Needs Chrome/CDP; no browser binary and no CI job yet |
| Visual-regression baselines | In-app screenshot API returns blank frames intermittently |
| GitHub push / pull request / required checks | `gh` not authenticated; no token |
| Cloudflare / Vercel deployment | Owner credentials and authorisation unavailable |
| Live CSP/HSTS/map verification | Requires a deployment |
| Realistic rigged GLB chef | No GLB asset or 3D authoring tooling |

These are reported as not executed. No pass result is claimed for them.
