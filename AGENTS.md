# AGENTS.md

The single source of truth for every AI agent in this repository. `CLAUDE.md` and `GEMINI.md` are symlinks to this file. Tool-neutral rules live in `.agents/rules/`, linked as `.claude/rules` and `.agent/rules`.

## Read first
1. `docs/PRD.md`: behavior. Do not invent behavior it does not describe. Ask, or mark an assumption in the PRD.
2. `docs/SDD.md`: structure, data model, interfaces and the invariants (INV-*) the verification layer checks.
3. `docs/TSD.md`: gates and their configuration. Section 11 maps every rule to its mechanism.
4. `docs/DESIGN.md`: tokens, components and states.

## Current phase
Phase 1 is done. The Phase 2 proposal is TSD sections 9, 11, 12 and 13. No code exists yet, so the gates in TSD are planned, not running. Until Phase 3 proves them, follow the rules below by hand. Once a gate exists, the gate is the rule.

## Structure
- `src/core`: pure domain logic. Imports nothing from `src/web` and no framework or I/O package.
- `src/web`: Next.js, React, CSS, adapters. Imports `src/core` only through `@kui/core/<module>`.
- `src/web/features/<feature>`: one folder per user-visible feature. Features never import each other. `src/web/app` is the only place they meet.
- Shared UI goes to `src/web/design-system`. Shared logic goes to `src/core`.

## Rules
- `.agents/rules/workflow.md`: branches, ownership, commits, pull requests.
- `.agents/rules/code.md`: code rules that no gate covers yet, or that need judgment.
- `.agents/rules/verify.md`: the verification layer's checklist and output.
- `.agents/rules/reporting.md`: how to report work and corrections.

## Documents
The PRD, SDD, TSD and DESIGN.md are the only documents. Do not create other markdown files unless a deliverable explicitly requires one. When behavior, structure or tooling changes, update the matching document and its changelog in the same pull request.
