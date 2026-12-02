SHANTI SAGAR PURE VEG — REMEDIATION DELIVERY
Date: 2026-12-02
Branch: remediation/master-delivery
Baseline: 6e6faf90f49f28c9ee9f4cc242151831a91f8266

FILES IN THIS FOLDER
- Shanti-Sagar-Remediation-Report.docx  — full report, readable on Android/Word
- DELIVERY_SUMMARY.md                    — short summary of changes and next steps
- VERIFICATION_LOG.md                    — exact commands and observed results
- MASTER_REMEDIATION.md                  — full remediation report
- SECURITY_AND_STABILITY_REMEDIATION.md  — security findings and honest status
- 3D-ARCHITECTURE.md                     — 3D design, quality tiers, character status
- CHANGED_FILES.txt / DIFF_STAT.txt      — change inventory

DOWNLOADS (in /sdcard/Download)
- Shanti-Sagar-Remediation-2026-12-02.zip
  Full source tree with the remediation, docs and reports. Excludes
  node_modules, .git, dist, caches and test output.
- Shanti-Sagar-Demo-Build-2026-12-02.zip
  Ready-to-upload DEMO build (dist/). It is intentionally noindex and
  robots.txt disallows crawling. Do not publish it as the authorised
  production site.

IMPORTANT ABOUT THE DEMO BUILD
The demo build was produced from the working tree before a new commit was
created, so dist/release.json still reports the baseline commit
6e6faf90f49f28c9ee9f4cc242151831a91f8266. After committing the branch,
rebuild with `npm run build` so the release marker matches the deployed commit.

VERIFIED LOCALLY
- TypeScript app and node configs: pass
- ESLint source/scripts/config/tests: pass
- npm audit and npm audit --omit=dev: 0 vulnerabilities
- Node regression tests: 6/6 pass
- Header drift check: pass
- Strict asset check: clean
- Demo build: pass (noindex, Disallow: /)
- Production-mode build: pass (canonical, OG/Twitter, JSON-LD, sitemap)

NOT VERIFIED HERE (honest blockers)
- Playwright browser and axe suite: Android/aarch64 host, browsers not installed
- GitHub push/PR and required checks: gh not authenticated
- Cloudflare/Vercel deployment and live headers: owner credentials unavailable
- Realistic rigged GLB chef: no asset or 3D authoring tooling

NEXT STEPS
1. Review the diff and run `npm run verify`.
2. Run the Playwright suite in CI or on a supported host.
3. Push the branch and open a pull request; do not push to main.
4. Deploy from the reviewed commit after owner authorisation.
5. Run `node scripts/verify-public.mjs <url> <deployed-commit-sha>`.

The production SEO mode is gated behind VITE_SITE_MODE=production and an
explicit VITE_SITE_URL. Do not enable it until the owner authorises the domain
and listing facts.
