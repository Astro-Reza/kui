# Process log

Living notes on coordination, decisions and open design debt. Updated 2026-12-02 after Phase 0 housekeeping.

## Decisions recorded this pass

| Id | Summary | Where |
|---|---|---|
| D7 | A12 confirmed: reactivating a cancelled project returns it to Planned | PRD §6, resolved A12 |
| D9 | Analytics uses two AD/ART divisions; fix four-group Figma frames | PRD flow 8, Q11; DESIGN §8 |
| D12 | Sign-in rate limits closed per PRD Q8 | DESIGN §10.2, §10.6 |

## Still open (2026-12-02)

### Product (PRD §8)

- Q2 — Who is an admin: all BPH and KUI staff, or only some?
- Q4 — Do performance points and ranks reset each membership period (A3)?
- Q5 — Reject on point confirmation, and does the volunteer see a reason?
- Q6 — Points target per project vs per volunteer?
- Q7 — “vs last period” for 4 weeks and Year periods?

### Design (DESIGN §10.6)

- Token proposals not yet added: `border/focus`, `bg/skeleton`, `overlay/scrim`.
- Q5 and Q6 design notes still track open PRD questions (Reject UI exists; target drawn as one number).
- Still undesigned (also PRD §7): Sort and View, panel “…” menus, sidebar global search, Reports page, Edit Profile, password reset, layouts under 1920 px.

### Engineering / ops

- Upcoming feature folders (`auth`, `open-tabs`, `task-control`, `project-control`, `report-export`, volunteer section) registered in `ownership.json`; code not started.
- Volunteer section Figma frames need cleanup before Phase 5 (see kui-next-steps §5).
- Enable “delete branch after merge” in GitHub repo settings (REZA).

## Stale remote branches (checked 2026-12-02)

| Branch | Safe to delete? | Notes |
|---|---|---|
| `claude/project-thread-32xje5` | Yes | Ancestor of `main` |
| `claude/project-thread-8cqvig` | Review | 2 commits not on `main`; overlap with merged `claude/backend` work—confirm before delete |
| `cursor/tracker-seed-4db5` | Yes | Seed merged via #29 |
| `cursor/ui-scale-sidebar-4b2e` | Yes | Scale/sidebar merged via #31–#32 |

## Changelog

- 2026-12-02: Phase 0 rewrite; D7, D9, D12; stale branch table; ownership registrations for upcoming features.