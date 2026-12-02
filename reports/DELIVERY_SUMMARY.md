# Delivery summary — Shanti Sagar Pure Veg

Date: 2026-12-02
Branch: `remediation/master-delivery`
Baseline: `6e6faf90f49f28c9ee9f4cc242151831a91f8266`

## What changed

### Security and delivery

- One source of truth for CSP, HSTS, frame protection, Permissions-Policy and
  cache rules: `security/headers.config.mjs`.
- Generated `public/_headers` and `vercel.json`, with a CI drift check.
- Google Maps is allowed only through an explicit `frame-src` allow-list.
- GitHub Actions use full commit SHAs, read-only permissions and concurrency.
- Lockfile repair opens a pull request; it never pushes to `main`.
- Dependency overrides/upgrades bring `npm audit` to zero.

### Stability and assets

- Explicit typed image variants; no filename-based URL rewriting.
- Strict asset validator; 34 deployed images; unused files in `archive/`.
- Explorer history guard and focus preservation.
- Three.js texture setup moved out of render.

### Accessibility

- Hindi host copy uses `lang="hi"`.
- Persistent, scoped live region separate from interactive controls.
- Focus trapping, Escape/backdrop close and focus restoration.
- Reduced motion disables non-essential 3D motion.
- Decorative canvases are hidden from assistive technology; equivalent controls
  remain in the DOM.

### 3D

- Central `src/three/` scene and quality-tier detection.
- Inline 3D table with photograph fallback and manual option.
- High-tier desktop hero 3D thali, mounted after the page settles.
- Stylised procedural chef host with a state machine and illustrated fallback.
- No rigged GLB asset is claimed or invented.

### SEO

- Demo remains `noindex` with `Disallow: /`.
- Authorised production mode adds canonical, Open Graph, Twitter, JSON-LD,
  `robots.txt` and `sitemap.xml`.
- Unknown business facts are omitted.

### Final re-audit fixes

- CSP no longer blocks a font: only the Latin Manrope `woff2` is shipped, as a
  file (`src/styles/fonts.css` + `src/assets/fonts/manrope-latin.woff2`).
- Dish dialog closes deterministically (effect-driven native `close()`), no
  longer depends on an exit animation.
- Removed cross-container `layoutId`, so the dialog no longer opens scrolled
  past its header or overflows horizontally.
- Dialog header is sticky, keeping Back/Close reachable on short phones.
- Filter chips no longer transition background/colour, fixing the pressed
  "Conveyor view" 1.08:1 contrast failure.
- Host dismissal persists across menu view/filter changes.
- Permissions-Policy trimmed to long-standing features.
- Chef gained blinking eyes and articulated fingers (still procedural).
- New Playwright regressions for dialog removal and reachable close controls.

## Verified locally

- TypeScript application and node configs: pass.
- ESLint on source, scripts, config and tests: pass, 0 warnings.
- `npm audit` and `npm audit --omit=dev`: 0 vulnerabilities.
- Node regression tests: 6/6 pass.
- Header drift check: pass.
- Strict asset check: clean.
- Demo build: pass, `noindex` and `Disallow: /`, `release.json` = `9c0666c`.
- Production-mode build: pass, canonical/OG/Twitter/JSON-LD/sitemap.
- axe-core (in-app browser): 0 site violations across 5 UI states.
- Dialog open/close/focus/scroll: pass; console: 0 messages.

## Not verified here

- Playwright browser and axe suite: Android/aarch64 host, browsers not installed.
  axe-core was still run by injecting it into the local production preview.
- Lighthouse: needs Chrome/CDP; no binary here and no CI job yet.
- GitHub push/PR and required checks: `gh` not authenticated.
- Cloudflare/Vercel deployment and live headers: owner credentials unavailable.
- 3D visuals: WebGL2 present but R3F's first frame never completed in this
  WebView; only the fallback was verified.
- Realistic GLB chef: no asset or authoring tooling.

## Next actions

1. Review the diff and run `npm run verify`.
2. Run the Playwright suite in CI or on a supported host.
3. Push the branch and open a pull request; do not push to `main`.
4. Deploy from the reviewed commit after owner authorisation.
5. Run `scripts/verify-public.mjs` with the deployed commit SHA.

## Key files

- `docs/MASTER_REMEDIATION.md` — full remediation report.
- `docs/SECURITY_AND_STABILITY_REMEDIATION.md` — security findings and status.
- `docs/3D-ARCHITECTURE.md` — 3D design, quality tiers and character status.
- `docs/ASSET-LICENSES.md` — asset provenance and archive notes.
- `reports/VERIFICATION_LOG.md` — commands and observed results.
- `README.md` — build, verify, SEO and deployment instructions.
