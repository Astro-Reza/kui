# SDD: KUI Volunteer Tracker

Status: draft v0.1, 2026-11-30. Living document; every change is recorded in the changelog. Companion documents: PRD.md (behavior), TSD.md (tooling and gates), DESIGN.md (visual system).

## 1. Goals that shape the architecture
1. Many agents can work in parallel without touching the same files.
2. The correct pattern is the easiest one. Wrong patterns fail a compiler, linter or test, not a review.
3. Business rules are pure functions that can be checked by property tests (the invariants in section 7).
4. v1 runs on mock data. Real persistence plugs in later without changing features.

## 2. Stack

| Concern | Choice | Reason |
|---|---|---|
| Language | TypeScript, strictest settings | Type errors are the cheapest gate |
| Runtime and package manager | Node.js LTS, pnpm | Lockfile is strict and fast in CI |
| Web framework | Next.js App Router, React | Server Components and Server Actions remove a separate API layer that agents would have to keep in sync |
| Styling | CSS Modules and CSS custom properties generated from Figma tokens | Plain CSS can be gated by Stylelint so that only token values pass |
| Validation | Zod | One schema validates input at every boundary and infers its type |
| Auth | Better Auth (username and password, database sessions) | Avoids hand-written crypto and session code; has a memory adapter for the mock phase |
| Persistence (after mock phase) | PostgreSQL with Drizzle | Typed schema and migrations make schema drift a compile error |
| Charts | Hand-built SVG components in the design system | Two chart types only; a library would bring its own styling outside the tokens |
| Export | CSV written directly; XLSX with exceljs; PDF with @react-pdf/renderer | Three formats requested; each library covers one |
| Tests | Vitest, Testing Library, fast-check, Playwright, axe-core | Unit, property, component, end-to-end, accessibility |
| Hosting | Vercel; GitHub for code and CI | Native Next.js hosting; GitHub Actions and rulesets enforce branching |

Every dependency is listed with its reason in TSD section 3. A new dependency needs a reason added there in the same PR.

## 3. The two main directories

```
src/
  core/   domain and application logic: pure TypeScript
  web/    everything that touches Next.js, React, CSS, the network or storage
```

**Import ban, both directions:**
- `core` imports nothing from `web`, and no framework or I/O package (React, Next.js, node:fs, database drivers, Better Auth). Its only third-party dependency is Zod.
- `web` imports `core` only through each module's public entry, `@core/<module>`. It never reaches into a module's internals.

The ban is enforced three ways (TSD section 5): separate TypeScript projects (core cannot resolve web paths or DOM and Node types), dependency-cruiser rules, and ESLint `no-restricted-imports`.

## 4. Directory layout

```
src/
  core/
    shared/          Result type, branded ids, dates (LocalDate, Asia/Jakarta), errors
    people/          users, positions, divisions, archiving
    projects/        project entity, status, goal status
    tasks/           task entity, status machine, backlog reasons, kanban order
    enrollment/      enroll, withdraw, capacity, enrollability
    points/          points editing, review, confirmation, totals, ranks
    analytics/       period maths, KPIs, comparisons, weekly series
    workspace/       open tabs, recently opened
    ports/           repository and service interfaces implemented in web
  web/
    app/             Next.js routes only: thin files that compose features
    features/        one folder per user-visible feature (section 5)
    design-system/
      tokens/        generated CSS and TS from design/tokens.json; never edited by hand
      components/    shared components mapped to Figma components
    shell/           App Header, Sidebar, Open Tabs Dock layout
    server/
      adapters/
        mock/        in-memory repositories seeded with deterministic fixtures
        postgres/    Drizzle repositories (after the mock phase)
      auth/          Better Auth wiring
      actions/       Server Action helpers: session, role check, validation
      export/        CSV, XLSX and PDF writers
design/
  tokens.json        snapshot of the Figma variables; the single source of truth for tokens
  baselines/         Figma screenshots used for visual comparison
tools/               custom lint rules, structure checks, token generator
```

## 5. Feature folders

Each feature folder under `src/web/features/` has the same shape:

```
<feature>/
  index.ts           public entry: the only file other code may import
  <Feature>.tsx      top-level view(s)
  actions.ts         Server Actions for this feature (if any)
  queries.ts         server-side reads for this feature
  *.module.css       styles using tokens only
  <feature>.test.tsx component tests
  <feature>.e2e.ts   Playwright tests
```

| Folder | Section | Covers |
|---|---|---|
| `auth` | shared | sign in, sign out, session |
| `open-tabs` | shared | Open Tabs Dock state, open and close tabs |
| `admin-home` | admin | admin homepage panels |
| `projects` | both | project list, stats, search, sort, recently opened (role-specific stats) |
| `task-board` | both | kanban (admin columns; volunteer columns derived from enrollment) |
| `task-list` | admin | General Task and Media and Design list tabs with stats |
| `volunteers` | admin | volunteers table, filters, selection, bulk archive |
| `analytics` | admin | admin analytics page |
| `volunteer-home` | volunteer | volunteer homepage panels |
| `project-enrollment` | volunteer | project detail, enroll, confirm, withdraw, goal |
| `my-progress` | volunteer | volunteer analytics page |
| `report-export` | both | CSV, XLSX and PDF export of Volunteers, Analytics and My Progress |

Rules: a feature never imports another feature. Shared UI goes to `design-system`, shared logic goes to `core`. Routes in `web/app` import features only through `index.ts`.

## 6. Data model

All aggregates (points totals, ranks, progress, on-time rate) are computed from these records and are never stored.

```
User        id, username, name, email, nim, role(admin|volunteer),
            position(ketua_tim|sekretaris|ketua_hospitality|ketua_media_design|ketua_administration|member),
            division(media_design|administration), archivedAt?
Project     id, title, type(camp|event|conference|other), startsOn, endsOn,
            status(planned|in_progress|on_hold|cancelled|finished), pointsTarget, createdAt, updatedAt
Task        id, projectId, title, category(general|media_design), dueOn, points, spots,
            status(backlog|preparation|in_progress|finished), backlogReason(none|on_hold|cancelled),
            position, completedOn?, createdAt, updatedAt
Enrollment  id, taskId, userId, state(enrolled|withdrawn|in_review|confirmed|rejected),
            enrolledAt, withdrawnAt?, reviewedAt?, reviewedBy?, confirmedPoints?
OpenTab     userId, kind(task|project), refId, openedAt, position
RecentView  userId, kind(task|project), refId, viewedAt
Session     managed by Better Auth
```

Dates without a time (`startsOn`, `endsOn`, `dueOn`, `completedOn`) are calendar dates in Asia/Jakarta.

## 7. Invariants

These are what the verification layer checks. Each one has an id that tests and PRs reference. "Property" means a fast-check property test over generated states; "type" means it cannot compile; "lint" means a lint rule; "e2e" means Playwright.

### Enrollment
- **INV-E1** Active enrollments of a task (state enrolled, in_review or confirmed) never exceed its spots. *Property*
- **INV-E2** A volunteer has at most one non-withdrawn enrollment per task. *Property*
- **INV-E3** Enroll succeeds only for an enrollable task: status backlog with reason none, or preparation; at least one spot; project not finished or cancelled. *Property*
- **INV-E4** Withdraw succeeds only while the task is backlog or preparation. *Property*
- **INV-E5** Only users with role volunteer can enroll, and only for themselves. *Property and e2e*

### Tasks and projects
- **INV-T1** Task status moves only forward: backlog → preparation → in_progress → finished. *Property; the status type exposes only legal transition functions*
- **INV-T2** backlogReason is none unless status is backlog. *Type (discriminated union) and property*
- **INV-T3** completedOn is set if and only if status is finished. *Type and property*
- **INV-T4** Points are a non-negative integer and can change only while status is not finished. *Property*
- **INV-T5** In the volunteer kanban, a task the volunteer is enrolled in shows under Enrolled when its status is backlog, otherwise under its status. *Property*

### Points and ranks
- **INV-P1** Enrollments enter in_review only when their task becomes finished. *Property*
- **INV-P2** Only an admin can confirm or reject. confirmedPoints is set once, equals the task's points at that moment, and never changes. *Property*
- **INV-P3** Performance points = sum of confirmedPoints of confirmed enrollments in the period. in_review and enrolled points are never included. *Property*
- **INV-P4** Ranks use competition ranking (1, 2, 2, 4) over non-archived volunteers. Division rank uses the same rule within one division. Rank 1 exists whenever there is at least one volunteer. *Property*
- **INV-P5** The sum of per-division points equals total points for the same period. *Property*

### Goals and analytics
- **INV-G1** Project goal status is exactly one of Achieved, On track, Enroll in more, Not achieved, decided by the rule in PRD section 6. *Property (total and exclusive)*
- **INV-A1** Completed-on-time is between 0 and 1, and undefined when there are no finished tasks. *Property*
- **INV-A2** Period comparisons use the previous period of the same length. *Property*
- **INV-A3** Exports in CSV, XLSX and PDF contain the same rows and values as the screen for the same filters and period. *Integration test that renders all three and compares*

### Access and data
- **INV-S1** Every Server Action checks the session and role before reading input. *Lint rule: actions must be created through `adminAction` or `volunteerAction` helpers*
- **INV-S2** A volunteer can read only their own enrollments, progress and goals. *e2e*
- **INV-S3** Archived users cannot sign in, are excluded from rankings and lists, and keep their confirmed history. *Property and e2e*

### Structure and design
- **INV-D1** No color, font, size, spacing, radius or shadow literal appears outside `design-system/tokens`. *Lint (Stylelint and ESLint)*
- **INV-D2** Every screen in the design renders in Dark and Light with no token missing in either mode. *Token generator check and e2e screenshots in both modes*
- **INV-D3** No serious or critical axe violations on any route. *e2e*

## 8. Key interfaces

```ts
type Result<T, E> = { ok: true; value: T } | { ok: false; error: E }

interface Clock { today(): LocalDate; now(): Instant }

interface TaskRepository {
  byId(id: TaskId): Promise<Task | null>
  byProject(id: ProjectId): Promise<Task[]>
  save(task: Task): Promise<void>
}
interface EnrollmentRepository {
  byTask(id: TaskId): Promise<Enrollment[]>
  byUser(id: UserId): Promise<Enrollment[]>
  save(e: Enrollment): Promise<void>
}

enroll(input: { task: Task; project: Project; existing: Enrollment[]; actor: User; now: Instant })
  : Result<Enrollment, 'not_volunteer' | 'not_enrollable' | 'full' | 'already_enrolled'>
withdraw(input: { enrollment: Enrollment; task: Task; actor: User; now: Instant })
  : Result<Enrollment, 'not_owner' | 'too_late'>
advanceTask(task: Task, to: TaskStatus, today: LocalDate): Result<Task, 'illegal_transition'>
setPoints(task: Task, points: number): Result<Task, 'finished' | 'invalid_points'>
review(e: Enrollment, task: Task, actor: User, decision: 'confirm' | 'reject', now: Instant)
  : Result<Enrollment, 'not_admin' | 'not_in_review'>
performancePoints(enrollments: Enrollment[], period: Period): number
ranks(volunteers: User[], points: Map<UserId, number>): Map<UserId, number>
goalStatus(input: { project: Project; confirmed: number; inReview: number; enrolled: number }): GoalStatus
```

The use cases in `core` are pure. A Server Action loads the records through the repositories, calls the use case, and saves the result. Domain errors are values, never exceptions.

## 9. Request flow
- **Reads**: a route renders a feature's Server Component, which calls `queries.ts`, which uses the repositories from `web/server/adapters` and the pure functions from `core`.
- **Writes**: a `<form>` posts to a Server Action. The action goes through `adminAction` or `volunteerAction` (session, role, Zod), then the core use case, then the repository save, then `revalidatePath`.
- **Export**: a Route Handler builds the same view model as the screen, then hands it to the CSV, XLSX or PDF writer.

## 10. Multi-agent model
- The orchestrator assigns a feature folder or core module and a branch `<agent>/<folder>` before work starts. The assignment is recorded in `ownership.json`.
- CI rejects any PR whose changed files fall outside the paths its branch owns (TSD section 6).
- Work on a shared area (`core/*`, `design-system`, `shell`, `tools`, configuration) is its own assignment, serialized.

## Changelog
- 2026-11-30 v0.1: first draft.
