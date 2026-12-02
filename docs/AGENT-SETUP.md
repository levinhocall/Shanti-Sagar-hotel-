# Agent setup, skills and MCP audit

Date: 2026-12-02. Scope: OpenCode in AntiGem, global config
`~/.config/opencode/`, this repository, and the MCP servers in
`~/.antigem_bridge/opencode/opencode.json`.

No third-party install script was executed. Skills were copied from shallow Git
clones after inspecting `SKILL.md`, licence and contents.

## Result at a glance

| Item | Before | After |
| --- | --- | --- |
| Skill directories on disk | 96 | 115 |
| Unique skill content | 90 | 115 |
| Upstream repositories | 7 | 13 |
| MCP servers configured | 9 | 9 (audited, unchanged) |
| Agent instruction files | none | global + project `AGENTS.md` |

The "63 installed" figure shown by the app did not match the filesystem. The
directory contained 96 valid `SKILL.md` files before this pass (90 unique after
6 duplicate pairs). The running OpenCode server only advertised 13 because the
remaining skills were installed after it started and the filesystem watcher
backend is unsupported on this platform. Restart the app (or run `/reload`) to
load all 115.

## Agent configuration

- `~/.config/opencode/AGENTS.md` — global role, stack defaults, delivery
  workflow, quality gates, skill routing, approval rules and definition of done.
- `AGENTS.md` (repository root) — project facts, commands, architecture map and
  ten hard invariants (demo `noindex`, no invented business facts, LCP image,
  WebGL fallback, generated headers, asset validation, accessibility, no
  unauthorised deploy, pinned Actions, provenance).

`AGENTS.md` is additive. It does not replace OpenCode's base system prompt, so
tool guidance, permissions and provider behaviour stay intact.

## Skills added in this pass (25)

All have a valid `SKILL.md` with `name` and `description`, a unique path-derived
ID, and permissive licences.

| Area | Skill IDs | Source | Licence |
| --- | --- | --- | --- |
| GSAP core/timeline/scroll/React/plugins/performance/utils/frameworks | `gsap-core`, `gsap-timeline`, `gsap-scrolltrigger`, `gsap-react`, `gsap-plugins`, `gsap-performance`, `gsap-utils`, `gsap-frameworks` | `greensock/gsap-skills` | MIT |
| Motion + scroll (Framer Motion/Motion v12 + ScrollTrigger) | `gsap-framer-scroll-animation` | `github/awesome-copilot` | MIT |
| Accessibility, SEO, Core Web Vitals, web quality audit | `accessibility`, `seo`, `core-web-vitals`, `web-quality-audit` | `addyosmani/web-quality-skills` | MIT |
| Supabase + Postgres best practices | `supabase`, `supabase-postgres-best-practices` | `supabase/agent-skills` | MIT |
| Prisma ORM, client API, Postgres setup | `prisma-orm-setup`, `prisma-client-api`, `prisma-postgres-setup` | `prisma/skills` | MIT |
| Security review, bug finding, git/PR flow | `security-review`, `find-bugs`, `commit`, `create-branch`, `iterate-pr` | `getsentry/skills` | Apache-2.0 |
| GitHub Actions hardening and releases | `github-actions-hardening`, `github-release` | `github/awesome-copilot` | MIT |

Deliberately **not** installed: deprecated Prisma compatibility skills,
duplicate Neon/Supabase variants, marketing/SEO content farms, and any repo that
required running an installer or granting credentials.

## Full installed inventory (115)

### cloudflare/skills — 24 (Apache-2.0)
`agents-sdk`, `artifacts`, `basin`, `cf-cli`, `cloudflare`, `cloudflare-app-bootstrap`, `cloudflare-email-service`, `cloudflare-one`, `cloudflare-one-migrations`, `durable-objects`, `flagship`, `frameworks-on-cloudflare`, `gateway-workers`, `k2`, `nextjs-on-cloudflare`, `sandbox-migrate-to-next`, `sandbox-next`, `sandbox-stable`, `turnstile-spin`, `web-perf`, `workers-best-practices`, `workers-development`, `workers-profiling`, `wrangler`

### anthropics/skills — 20 (Apache-2.0)
`academy-guide`, `algorithmic-art`, `brand-guidelines`, `canvas-design`, `claude-api`, `discernment-nudge`, `doc-coauthoring`, `docx`, `frontend-design`, `internal-comms`, `mcp-builder`, `pdf`, `pptx`, `skill-creator`, `slack-gif-creator`, `template`, `theme-factory`, `web-artifacts-builder`, `webapp-testing`, `xlsx`

### obra/superpowers — 15 (MIT)
`brainstorming`, `diagnosing-superpowers`, `dispatching-parallel-agents`, `executing-plans`, `finishing-a-development-branch`, `receiving-code-review`, `requesting-code-review`, `subagent-driven-development`, `systematic-debugging`, `test-driven-development`, `using-git-worktrees`, `using-superpowers`, `verification-before-completion`, `writing-plans`, `writing-skills`

### CloudAI-X/threejs-skills — 13 (MIT)
`threejs-animation`, `threejs-asset-pipeline`, `threejs-fundamentals`, `threejs-geometry`, `threejs-interaction`, `threejs-lighting`, `threejs-loaders`, `threejs-materials`, `threejs-performance`, `threejs-postprocessing`, `threejs-react-three-fiber`, `threejs-shaders`, `threejs-textures`

### nextlevelbuilder/ui-ux-pro-max-skill — 7 (MIT)
`banner-design`, `brand`, `design`, `design-system`, `slides`, `ui-styling`, `ui-ux-pro-max`

### vercel-labs/agent-skills — 9 (no licence file)
`composition-patterns`, `deploy-to-vercel`, `react-best-practices`, `react-native-skills`, `react-view-transitions`, `vercel-cli-with-tokens`, `vercel-optimize`, `web-design-guidelines`, `writing-guidelines`

### greensock/gsap-skills — 8 (MIT)
`gsap-core`, `gsap-frameworks`, `gsap-performance`, `gsap-plugins`, `gsap-react`, `gsap-scrolltrigger`, `gsap-timeline`, `gsap-utils`

### getsentry/skills — 5 (Apache-2.0)
`commit`, `create-branch`, `find-bugs`, `iterate-pr`, `security-review`

### addyosmani/web-quality-skills — 4 (MIT)
`accessibility`, `core-web-vitals`, `seo`, `web-quality-audit`

### github/awesome-copilot — 3 (MIT)
`github-actions-hardening`, `github-release`, `gsap-framer-scroll-animation`

### prisma/skills — 3 (MIT)
`prisma-client-api`, `prisma-orm-setup`, `prisma-postgres-setup`

### shadcn-ui/ui — 2 (MIT)
`migrate-radix-to-base`, `shadcn`

### supabase/agent-skills — 2 (MIT)
`supabase`, `supabase-postgres-best-practices`

## MCP servers (9 configured, unchanged)

All nine connected at the last server start (2026-12-02 20:35 IST), exposing
about 165 tools. Local servers return 401 without the `X-Device-Id` header,
which is expected outside OpenCode.

| Server | Type | Tools | Purpose | Verdict |
| --- | --- | --- | --- | --- |
| `browser_mcp` | local HTTP | 18 | In-app browser: open, read, click, screenshots, console/network | Keep — core for UI verification |
| `context7` | remote | 2 | Current library/framework documentation | Keep — core for React/Next/Tailwind/Three/GSAP |
| `stitch` | remote | 18 | AI UI design → frontend code | Keep — useful for premium UI exploration; header API key is empty, verify auth |
| `terminal_mcp` | local HTTP | 6 | App terminal sessions | Keep — overlaps the shell tool |
| `custom_plugin_developer_mcp` | local HTTP | 12 | AntiGem webview extensions | App-only, not web development |
| `mini_app_developer_mcp` | local HTTP | 19 | AntiGem mini apps | App-only, not web development |
| `theme_mcp` | local HTTP | 12 | AntiGem UI themes | App-only, not web development |
| `language_mcp` | local HTTP | 14 | AntiGem interface translation | App-only, not web development |
| `jarvis_mcp` | local HTTP | 64 | App orchestrator / sub-agent teams | App-only; largest tool surface |

Recommendation: keep the app servers for app work, but disable the app-only
ones when doing a long website build to cut context cost. Do not disable them
without the owner's approval.

Missing for full-stack web work (all need credentials or an explicit decision):

- **GitHub MCP** — needs a PAT or OAuth; enables issues, PRs, Actions, code search.
- **Supabase MCP** — needs project ref + PAT; enables schema, SQL, logs, branches.
- **Sentry MCP** — OAuth; pairs with `security-review`/`find-bugs`.
- **Cloudflare MCP** — OAuth; pairs with `wrangler` and the Cloudflare skills.
- **Playwright MCP** — local, no credentials; optional because `browser_mcp` and
  the project's Playwright suite already cover browser testing.

## Missing dependencies

| Dependency | Needed by | Status / action |
| --- | --- | --- |
| `jq` | `web-quality-audit/scripts/analyze.sh` | Missing. `pkg install jq` |
| Playwright browsers | `npm run test`, E2E specs | Not in `~/.cache/ms-playwright`; run `npx playwright install chromium` (and `webkit` when needed) |
| GitHub CLI auth | `commit`, `create-branch`, `iterate-pr`, `github-release` | `gh` installed but not logged in; `gh auth login` |
| Supabase CLI | `supabase` local dev/migrations | Missing; use `npx supabase` or the MCP server |
| Prisma CLI | `prisma-*` setup/migrations | Missing globally; `npx prisma` works |
| Lighthouse CLI | `core-web-vitals`, `web-quality-audit` | Missing; use `npx lighthouse` (network install) |
| Wrangler | Cloudflare deploy | Local devDependency only; use `npx wrangler` |
| Vercel CLI/token | `deploy-to-vercel`, `vercel-cli-with-tokens` | Not configured; add only with owner approval |
| Chromium/WebKit system binaries | Playwright `CHROMIUM_PATH` | Verify on this device before claiming E2E coverage |

## Compatibility issues

1. **Stale skill registry.** OpenCode loaded only 13 skills at the last start;
   the skills-directory watcher reports `watcher backend not supported` on this
   Linux environment. Skills installed afterwards are not advertised until the
   app/OpenCode server restarts. Restart once, then confirm the list.
2. **Duplicates resolved.** Six duplicate copies from
   `nextlevelbuilder/ui-ux-pro-max-skill` (`banner-design-2`, `brand-2`,
   `design-2`, `design-system-2`, `slides-2`, `ui-styling-2`) had different IDs
   but identical display names and bodies. They were moved (not deleted) to
   `$TMPDIR/removed-duplicate-skills-2026-12-02/`. The originals remain.
3. **Claude/Copilot-specific frontmatter** (`allowed-tools`, `compatibility`,
   `metadata`) is accepted but ignored by OpenCode V2. Skills still load; tool
   restrictions in that frontmatter do not apply, so permissions must be enforced
   by OpenCode.
4. **Tool-name assumptions.** A few skills mention Claude `Task`, VS Code
   Copilot, `gh`, `jq` or CLIs that are not installed. They degrade to manual
   steps; no security impact.
5. **`stitch` auth.** The configured header has an empty `X-Goog-Api-Key`. The
   server connected at startup, but tool calls may fail until OAuth/API key is
   set in the app.
6. **No dedicated TypeScript, Tailwind, Next.js or Motion skill.** Coverage is
   split across `react-best-practices`, `shadcn`, `ui-ux-pro-max`,
   `nextjs-on-cloudflare` and the GSAP/Motion pair. Use context7 for exact API
   details. No trusted standalone skill was found that was worth the duplication.
7. **Licence gap.** `vercel-labs/agent-skills` (9 installed skills) has no
   `LICENSE` file at HEAD. They are official Vercel skills, but "no licence"
   means no explicit redistribution grant. Keep for local use; do not republish
   those files without checking with Vercel.
8. **Project baseline.** `npm run verify` and the Playwright suite were not run
   during this configuration pass (no code changed). Run them before the next
   delivery claim.

## How to confirm after restart

1. Restart the AntiGem app or run `/reload`.
2. Ask for the skill list; expect 115 IDs.
3. Check the log for `skills rescanned` and confirm the count.
4. Load one new skill explicitly (`@seo`, `@gsap-scrolltrigger`,
   `@security-review`) to confirm discovery.
