# V5 remediation delivery

Date: 2026-12-03
Branch: `remediation/v5-delivery` (based on `main` @ `7ba7e74`)
Purpose: carry the audited remediation work onto the current Cinematic V5
experience without regressing it.

## Why this branch exists

`remediation/master-delivery` was built on `6e6faf9`, before Cinematic V5 was
merged into `main`. The two lines replaced the same page sections with different
implementations, so a wholesale merge conflicted in 24 files and would have
regressed V5. This branch starts from `main` and ports only the fixes that are
still real defects in V5.

## Confirmed defects fixed here

### 1. Google Maps was blocked in production (high)

The deployed CSP had no `frame-src` directive, so frames fell back to
`default-src 'self'` and the Google Maps iframe could never load. Verified
against the live Worker before the fix:

```text
content-security-policy: default-src 'self'; …; frame-ancestors 'none'; …
# no frame-src → https://www.google.com/maps iframe blocked
```

`security/headers.config.mjs` now declares an explicit two-origin allow-list
(`https://www.google.com`, `https://maps.google.com`) with no wildcard, and
`public/_headers` / `vercel.json` are generated from it.

### 2. `Permissions-Policy: usb=()` warning (low)

Older Chromium WebViews log "Unrecognized feature: 'usb'" on every load. The
directive is removed; the policy keeps camera, microphone, geolocation and
payment.

### 3. Food-cinema chapter text below 4.5:1 (medium)

axe-core on the built V5 homepage reported two serious `color-contrast`
failures in the active chapter:

| Element | Measured |
| --- | --- |
| `.plate-index` ("Chapter 01 / 04") | #aa8968 on #f5eddf, 2.78:1 |
| chapter body copy | #958578 on #f5eddf, 3.05:1 |

The entrance keyframe animated the whole chapter from `opacity: .65`, and the
animation could be observed (and in this WebView could remain) at that value.
The keyframe now starts at `.9`, and `.plate-index` is darkened from `#815328`
to `#6f4522`, so even the first frame passes:

- `.plate-index` at 0.9 opacity ≈ 5.5:1
- body copy at 0.9 opacity ≈ 9.5:1

### 4. Dialog close controls scrolled out of reach (medium)

`.dialog-top` was static inside a scrolling `<dialog>`. It is now sticky with a
matching background, negative-margin bleed and top radius, so Back and Close
stay reachable on short screens. Verified at 384×394: after scrolling the dialog
to its end, the close button stays at `top: 28.7px`.

### 5. Filter chips animated their background (medium, preventative)

The shared button rule transitioned `background-color`. An off-screen chip can
keep the start colour while the pressed label changes, which produced a 1.08:1
state in the previous line. `.filter-row button` now transitions only transform
and border colour.

### 6. Dev dependency advisories (high)

`cross-spawn 7.0.0–7.0.6` (critical) and `ws 8.0.0–8.22.2` (high) were resolved
through `overrides` to `^7.1.2` and `^8.23.1`. `npm audit` and
`npm audit --omit=dev` both report 0 vulnerabilities.

## Infrastructure ported from the audited branch

- `security/headers.config.mjs` — single source of truth for CSP, HSTS, frame
  protection, Permissions-Policy and cache rules.
- `scripts/generate-headers.mjs` — generates `public/_headers` and `vercel.json`
  and fails on drift (`--check`).
- `scripts/validate-assets.mjs` — fails when a referenced `/images/...` file is
  missing or empty; reports unreferenced assets.
- `tests/node/` — CSP/frame-src contract, generated-header parity, asset
  integrity, SHA-pinned actions, no direct push to `main`, read-only CI.
- `package.json` — `test:node`, `headers:generate`, `headers:check`,
  `assets:check`, `audit:prod`, `verify`.
- `.github/workflows/v3-ci.yml` — adds header drift, asset integrity, Node
  regressions and the production dependency audit before the build; runs on
  `remediation/**` pushes.

## Verification executed on this branch

| Gate | Command | Result |
| --- | --- | --- |
| TypeScript | `node node_modules/typescript/bin/tsc --noEmit -p tsconfig.app.json` | Pass |
| ESLint | `node node_modules/eslint/bin/eslint.js .` | Pass, 0 warnings |
| Header drift | `node scripts/generate-headers.mjs --check` | In sync |
| Assets | `node scripts/validate-assets.mjs` | 36 referenced, 77 deployed, 0 missing/empty |
| Node regressions | `node --test tests/node/*.test.mjs` | 6/6 pass |
| Audit | `npm audit` | 0 vulnerabilities |
| Audit (prod) | `npm audit --omit=dev --audit-level=high` | 0 vulnerabilities |
| Lockfile | `npm ci --dry-run` | Up to date |
| Build | `vite build` + `render-cover.mjs` | Pass |

### Runtime checks (local production preview, 384×394 WebView)

- axe-core WCAG 2.0/2.1/2.2 A+AA: **0 violations** on the homepage, dish dialog,
  gallery lightbox and open mobile navigation.
- Horizontal overflow: 0 at 320, 360, 390, 768, 1024, 1440 and 1920 px
  (measured in same-origin iframes at each width).
- Dish dialog opens at `scrollTop 0`, sticky close stays visible after scrolling.
- Console: 0 messages.

## Not run here

- Playwright Chromium/WebKit and the repo's axe specs: no browser binaries for
  android/arm64. CI runs them on desktop Chromium, Pixel 7 and iPhone WebKit.
- Lighthouse: no Chrome/CDP on this host and no CI job yet.
- The Google Maps iframe under the real CSP: local preview does not send the
  Cloudflare `_headers`. Verified on the Cloudflare preview after deployment.

## Deployment

Push this branch and the connected Cloudflare Workers Builds integration creates
a preview deployment. `release.json` reports the commit that produced the build,
so `scripts/verify-public.mjs` can be run against the preview URL with that SHA.
