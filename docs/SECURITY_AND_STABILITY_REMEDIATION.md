# Security & Stability Remediation — Shanti Sagar Pure Veg

- Baseline: `main @ e5d0fdd5965b2491c9082725462fa6ebf32f2706`
- Branch: `remediation/security-stability`
- Verification policy: no test result is claimed without a real run. The `V3 Quality Gate` workflow (typecheck, ESLint, build, `wrangler deploy --dry-run`, Playwright production suite) validates this pull request.

## P1 — lockfile repair workflow pushed straight to main

- **Finding:** `repair-lockfile.yml` committed `package-lock.json` directly to `main` with `persist-credentials: true`, tag-pinned actions, no concurrency, recursion or duplicate-PR guards.
- **Fix:** repair branch + `gh pr create`; `persist-credentials: false`; least-privilege job permissions (`contents: write`, `pull-requests: write`); workflow-level `contents: read`; concurrency group; recursion guard (`github-actions[bot]` actor check); duplicate open-PR guard; drift detection.
- **Status:** FIXED BUT NOT VERIFIED (manual dispatch workflow).

## P1 — CI actions referenced mutable tags

- **Fix:** pinned to SHAs verified against real-world evidence:
  - `actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683` (v4.2.2 — pin file in demoiselle/framework, verified 2026-09-08)
  - `actions/upload-artifact@ea165f8d65b6e75b540449e92b4886f43607fa02` (v4.6.2 — `.projenrc.ts` in awslabs/generative-ai-cdk-constructs and Floorp CI runtime logs)
  - `actions/setup-node@49933ea5288caeca8642d1e84afbd3f7d6820020` (v4 — SHA resolved in a public Actions runtime log)
- **Status:** FIXED AND VERIFIED (pins themselves).

## P1 — no security headers on either host

- **Finding:** neither Workers static assets nor `vercel.json` served CSP, HSTS, frame protection or Permissions-Policy.
- **Fix:** `public/_headers` (Workers) + `vercel.json` headers: CSP, `nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, HSTS `max-age=31536000; includeSubDomains` (no preload, no subdomain claim), `Permissions-Policy` (camera/microphone/geolocation/payment/usb denied), cache rules (`/assets/*` immutable, HTML revalidated).
- **CSP is strictly `'self'`** because fonts (`@fontsource-variable/manrope`) and icons (`@phosphor-icons/react`) are bundled and all imagery is self-hosted. Documented exceptions: `style-src 'unsafe-inline'` (motion/react inline style attributes), `img-src data:`.
- **Status:** FIXED BUT NOT VERIFIED (needs a deployed preview to confirm actual headers).

## P2 — no dependency monitoring

- **Fix:** `.github/dependabot.yml` — weekly npm + github-actions ecosystems; minor/patch grouped; majors arrive as separate PRs. No `audit fix --force` anywhere.

## P2 — explorer history traps

- **Finding:** async `history.back()` without a closing guard; double close (Escape twice, backdrop + Escape, Android back race) popped an extra entry; repeated `open()` stacked panel history entries.
- **Fix:** `closing` ref reset on `popstate`/`hashchange`; panel switches and reopen-while-open use `replaceState` so only the first open pushes an entry; double-rAF focus restore and cleanup preserved.

## P2 — invented image URLs in ExplorerDialog

- **Finding:** `item.src.replace('.webp', '-900.webp')` derived URLs that may not exist.
- **Fix:** `item.large ?? item.src` — explicit typed field with a real fallback; `FoodImage` error boundary remains the last resort.

## P2 — texture mutation during render (ThreeCanvas)

- **Fix:** configuration moved into `useEffect` (`colorSpace`, clamped anisotropy, `needsUpdate`); context-loss handling unchanged.

## P3 — packaging script wrote outside the repository

- **Fix:** `--output-dir` default `<repo>/artifacts` enforced inside the repo; timestamped unique names; `--force` opt-in; excludes for node_modules/`.git`/`.env*`/caches/`docs/preview-*.png`/nested archives; ZIP integrity verification preserved.

## Manual steps (admin only; not executable via the integration)

1. Branch protection on `main`: require PR + approval + required check `Build and browser checks`; block force pushes and deletions.
2. Settings → Actions → default workflow token permissions: read-only.
3. Enable Dependabot alerts and security updates (Security tab).

## Remaining risks

- `lucide-react@1.74.0` / `motion@^14.14.0`: consistent in `package-lock.json` (resolved + integrity recorded); `npm ci` was not executable in this session — the CI run on this PR is the verification point.
- Deployed-header verification requires the next Cloudflare/Vercel preview deploy.
