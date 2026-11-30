# TSD: KUI Volunteer Tracker

Status: draft v0.5, 2026-11-30. Living document; every change is recorded in the changelog. This document turns the SDD into concrete settings, gates and checks.

## 1. Repository root

```
AGENTS.md                single source of truth for agents
README.md                human entry point
CLAUDE.md -> AGENTS.md   symlink
GEMINI.md -> AGENTS.md   symlink
.agents/
  rules/                 tool-neutral rules
  skills/                tool-neutral skills (added when the first one exists)
.claude/rules   -> ../.agents/rules    symlink (Claude Code)
.agent/rules    -> ../.agents/rules    symlink (Antigravity)
docs/                    PRD.md, SDD.md, TSD.md, DESIGN.md
design/                  tokens.json, baselines/
ownership.json           branch → owner → owned paths
gates/corrections.json   every agent correction → the gate that now prevents it
tools/                   eslint-plugin-local, checks, token generator
src/core, src/web
```

## 2. TypeScript

- `tsconfig.base.json`: `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitOverride`, `noImplicitReturns`, `noFallthroughCasesInSwitch`, `noPropertyAccessFromIndexSignature`, `useUnknownInCatchVariables`, `verbatimModuleSyntax`, `isolatedModules`, `forceConsistentCasingInFileNames`.
- `src/core/tsconfig.json`: composite project. `lib: ["ES2023"]` with no DOM. `types: []`, so Node and React types are absent. No `paths` to `web`.
- `src/web/tsconfig.json`: references core. Path alias `@core/*` maps only to `src/core/*/index.ts`.
- `tsc -b` is the type gate. `any` is banned by lint, and `@ts-ignore`, `@ts-expect-error` and `@ts-nocheck` are banned.

## 3. Dependencies and their reasons

| Package | Where | Reason |
|---|---|---|
| next, react, react-dom | web | framework |
| zod | core, web | boundary validation and inferred types |
| better-auth | web | password hashing and database sessions without custom crypto |
| drizzle-orm, drizzle-kit, @libsql/client | web (after mock phase) | typed schema and migrations on Turso |
| exceljs | web | XLSX export |
| @react-pdf/renderer | web | PDF export |
| typescript, eslint, typescript-eslint, @eslint/js | dev | type and lint gates |
| eslint-plugin-react, eslint-plugin-react-hooks, @next/eslint-plugin-next | dev | framework rules |
| eslint-plugin-playwright | dev | bans `waitForTimeout` and other unstable test patterns |
| dependency-cruiser | dev | architecture boundaries |
| stylelint, stylelint-config-standard, stylelint-declaration-strict-value | dev | token-only CSS |
| knip | dev | unused files, exports and dependencies |
| prettier | dev | formatting |
| vitest, @vitest/coverage-v8, @testing-library/react, happy-dom | dev | unit and component tests |
| fast-check | dev | property tests for invariants |
| @playwright/test, @axe-core/playwright | dev | end-to-end, visual and accessibility tests |
| @commitlint/cli | dev | commit message gate |
| lefthook | dev | local git hooks |

A dependency not in this table fails the `deps-documented` check, which compares `package.json` with this table.

## 4. Lint configuration

### ESLint (flat config)
- `linterOptions.noInlineConfig: true` and `reportUnusedDisableDirectives: "error"`, so an agent cannot switch a rule off in a file.
- typescript-eslint `strictTypeChecked` and `stylisticTypeChecked`.
- `@typescript-eslint/no-explicit-any`, `no-non-null-assertion`, `ban-ts-comment` (all), `switch-exhaustiveness-check`, `no-floating-promises`: error.
- `no-restricted-globals` and `no-restricted-properties`: `setTimeout`, `setInterval`, `requestAnimationFrame` outside `design-system/components` (no timers as fixes).
- `no-restricted-syntax`: `style={{…}}` JSX attributes with literal values; string literals matching color, px or rem patterns in `.tsx` files.
- `playwright/no-wait-for-timeout`, `playwright/no-force-option`: error.
- `local/no-comments`: every comment is an error, in every file type the linter reads.
- `local/feature-public-entry`: imports into `web/features/<x>/` from outside `<x>` must target `index.ts`.
- `local/action-through-guard`: a `"use server"` export must be the result of `adminAction(...)` or `volunteerAction(...)` (INV-S1).
- `local/no-retry`: bans identifiers and packages named like `retry`, `p-retry`, `backoff`, and loops around `await` with a counter and a catch. A panel's "Try again" button is allowed, because the user triggers it; it re-runs the panel's query once per click.

### dependency-cruiser
- `core-not-to-web`: `^src/core` must not import `^src/web`.
- `core-no-io`: `^src/core` may import only `zod` from `node_modules`, and no `node:` builtins.
- `web-to-core-public-only`: `^src/web` may import `^src/core/[^/]+/index\.ts$` only.
- `feature-isolation`: `^src/web/features/([^/]+)/` must not import `^src/web/features/(?!\1)`.
- `app-thin`: `^src/web/app` may import only `features/*/index.ts`, `shell` and `design-system` entries. Route Handlers (export, auth) are exported from feature entries and only re-exported in `web/app`.
- `no-circular`, `no-orphans`: error.

### Stylelint
- `scale-unlimited/declaration-strict-value` requires `var(--…)` for `color`, `background-color`, `border-color`, `fill`, `stroke`, `font-family`, `font-size`, `font-weight`, `line-height`, `margin*`, `padding*`, `gap`, `border-radius`, `box-shadow`, `border-width`. Allowed keywords: `inherit`, `currentColor`, `transparent`, `0`, `none`, `auto`.
- `color-no-hex`, `color-named: never`, `function-disallowed-list: [rgb, rgba, hsl, hsla]`.
- `comment-no-empty` plus the `no-comments` check from `tools/checks`.
- Files under `src/web/design-system/tokens/` are the only exception, and they are generated.

## 5. Structure checks (`tools/checks`, run by `pnpm gate:structure`)
- **feature-shape**: every folder in `src/web/features` has `index.ts` and at least one `*.test.tsx`; no nested feature folders.
- **markdown-allowlist**: the only `.md` files allowed are `README.md`, `AGENTS.md`, `docs/PRD.md`, `docs/SDD.md`, `docs/TSD.md`, `docs/DESIGN.md`, and files under `.agents/`. Any other `.md` fails.
- **agent-pointers**: `CLAUDE.md` and `GEMINI.md` are symlinks to `AGENTS.md`; `.claude/rules` and `.agent/rules` are symlinks to `.agents/rules`. When `.agents/skills` exists, `.claude/skills` must link to it.
- **tokens-fresh**: regenerates tokens from `design/tokens.json` and fails if the result differs from the committed files.
- **deps-documented**: every dependency in `package.json` appears in TSD section 3.
- **corrections-gated**: every entry in `gates/corrections.json` names a gate id that exists (an ESLint rule, dependency-cruiser rule, Stylelint rule, check, or test id). An entry without a gate must say `"gate": null` and give a `reason`.

## 6. Branching and ownership
- **Default branch protection** (GitHub ruleset on `main`): no direct pushes; pull request required; all CI jobs required; branch must be up to date; linear history; branch deleted on merge.
- **Branch name**: CI job `policy` requires `^(claude|antigravity)/[a-z0-9-]+$`, and the suffix must be a key in `ownership.json`.
- **ownership.json**: `{ "<branch>": { "owner": "<agent>", "paths": ["src/web/features/projects/**", …] } }`. Written by the orchestrator before work starts.
- **Owned paths**: CI fails when a PR changes a file outside its branch's `paths`. Two branches may not list overlapping paths; the `ownership-disjoint` check enforces that.
- **Local hook** (lefthook `pre-commit`): rejects commits on `main`, and rejects commits when `$AGENT_ID` does not match the branch owner in `ownership.json`.
- **Commit messages** (lefthook `commit-msg` and CI): commitlint with `header-max-length 60`, `body-empty`, `footer-empty` (except the required attribution trailers), `subject-case lower-case`, `subject-full-stop never`, and type enum `feat fix refactor test build ci chore docs`.
- **Rebase before PR**: the ruleset's "require branch up to date" plus linear history.

## 6a. Sign-in limits
- Per username: Better Auth rate limiting is not used for this; a pure `lockout` function in `core/people` decides from the stored failed-attempt timestamps and the injected `Clock` (INV-S5).
- Per IP: a Vercel Firewall rule allows 20 POST requests per minute to the sign-in route.
- No timer runs in the browser; the message shows the unlock clock time.

## 6b. Database
- Turso databases: `kui-prod` for Production and `kui-dev` for Preview and local development.
- `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` are set per Vercel environment; no other code reads them except `src/web/server/adapters/turso`.
- Migrations are generated by drizzle-kit into `drizzle/` and applied by a manual `pnpm db:migrate` before a deployment is promoted.
- Integration tests for the Turso adapter run against a local libSQL file database, never a remote one.

## 7. Tests
- **Vitest**: `src/core/**/*.test.ts` (unit and property), `src/web/**/*.test.tsx` (components with happy-dom).
- **fast-check**: every invariant in SDD section 7 has a test whose name starts with its id, for example `INV-E1 active enrollments never exceed spots`. The `invariants-covered` check fails if an id in the SDD has no test.
- **Playwright**: each feature has `*.e2e.ts`. It runs against `next build` with the mock adapter and a fixed clock (`2027-12-08`, the date in the design). Both color schemes are covered.
- **axe**: every e2e route runs an axe scan. Serious and critical findings fail.
- **Visual comparison**: Playwright screenshots are compared with `design/baselines/<frame>.png`. The difference is reported on the PR, not used as a gate, because font rendering differs between Figma and browsers.
- **Coverage**: `src/core` must have 100% branch coverage. No coverage target applies to `web`, where e2e tests cover behavior.
- **Determinism**: tests use the injected `Clock` and seeded fixtures. `Date.now`, `new Date()` without arguments and `Math.random` are banned in `src` by lint.

## 8. CI pipeline (GitHub Actions, every job required)
1. `install`: pnpm install with the frozen lockfile.
2. `policy`: branch name, owned paths, ownership disjoint, commit messages.
3. `types`: `tsc -b`.
4. `lint`: ESLint, Stylelint, dependency-cruiser, Knip, Prettier check.
5. `structure`: all checks in section 5, plus `invariants-covered`.
6. `test`: Vitest with coverage.
7. `build`: `next build`.
8. `e2e`: Playwright, axe, visual report.
9. `verify`: the verification layer (section 9).

## 9. Verification layer
A job runs an AI reviewer (Claude through the GitHub Action) with a fixed prompt kept in `.agents/rules/verify.md`. It must output JSON in a fixed schema, and the job fails unless every field passes:

- `goal_restated`: restates the PR's stated goal and confirms the diff delivers it, and nothing more.
- `invariants_touched`: lists the invariant ids the diff touches, and confirms each has a test in the diff or already passing.
- `states_covered`: for a feature PR, confirms every state in the Figma frames plus empty, loading and error exist and the additions are flagged.
- `design_reuse`: confirms no new component duplicates one in `design-system`.
- `scope`: confirms the PR is one whole feature, one cross-folder refactor, or one gate change.
- `bugs`: lists suspected bugs with file and line. Any entry fails the job.

The reviewer is advisory to the human. Antigravity review comes after all gates pass.

## 10. Design tokens pipeline
1. `design/tokens.json` is exported from the Figma variables (Primitives and Tokens collections, Dark and Light modes), text styles and effect styles.
2. `tools/tokens` generates `src/web/design-system/tokens/tokens.css` (custom properties, using `light-dark()` for mode pairs) and `tokens.ts` (typed names).
3. Components reference `var(--color-bg-surface)` and similar names only. TypeScript code refers to token names through `tokens.ts`.
4. `tokens-fresh` and Stylelint keep the files honest.
5. Code Connect maps each Figma component to its file in `design-system/components` where the Figma plan supports it.

## 11. Enforcement of each hard rule

| Rule | Mechanism |
|---|---|
| One folder per feature | `feature-shape` check; `feature-isolation` dependency rule |
| Import bans between the two main directories | TypeScript project references; dependency-cruiser `core-not-to-web`, `core-no-io`, `web-to-core-public-only` |
| No comments in code | ESLint `local/no-comments`; Stylelint comment check; `noInlineConfig` |
| No unsolicited markdown | `markdown-allowlist` check |
| No quick fixes (timers, sleeps, retries, polling) | ESLint bans on timers and retry patterns; `playwright/no-wait-for-timeout`. Root-cause analysis itself is judgment: one prose line in AGENTS.md |
| Terse commit messages | commitlint in `commit-msg` hook and CI |
| Corrections become gates | `gates/corrections.json` plus the `corrections-gated` check |
| No size metrics | Not mechanically enforceable. No size labels or size checks exist in CI, and the PR template asks for gates passed and invariants verified only. One prose line in AGENTS.md |
| One owner per branch | `ownership.json`, `ownership-disjoint`, owned-paths CI check, pre-commit owner check |
| Never commit to an unowned branch or main | Ruleset on `main`; pre-commit hook |
| Branch only when assigned | Branch name must be a key in `ownership.json` |
| Branch naming `<agent>/<folder>` | `policy` job regex |
| No two agents in one folder | `ownership-disjoint` check |
| Separate working directories | Not mechanically enforceable from the repo. Prose line in AGENTS.md; local threads use `git worktree` |
| Rebase and all gates before PR | Ruleset "require up to date" and required jobs |
| PR only for complete work | `verify` job field `scope`. Partly judgment |
| One PR per branch at a time; delete after merge | Ruleset auto-delete. A `policy` step fails if another open PR uses the same head branch |
| Problems found outside your folder are reported, not fixed | Owned-paths check rejects the fix |
| AGENTS.md single source; pointers only | `agent-pointers` check |
| Lint, test and CI independent of agents | All gates are plain pnpm scripts; no agent tool is required to run them |
| Don't weaken strictness | Config files are owned only by gate-change branches; `verify` flags any relaxation |
| No dependency without reason | `deps-documented` check |
| No hardcoded colors, sizes and fonts | Stylelint strict values; ESLint literal bans; `tokens-fresh` |

## Changelog
- 2026-11-30 v0.5: Turso (libSQL) replaces PostgreSQL; database section 6b.
- 2026-11-30 v0.4: README in the allowlist; .claude/rules pointer; app-thin allows re-exported route handlers.
- 2026-11-30 v0.3: sign-in limits (section 6a).
- 2026-11-30 v0.2: clarified that user-triggered "Try again" is not an automatic retry.
- 2026-11-30 v0.1: first draft.
