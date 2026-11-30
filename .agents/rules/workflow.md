# Workflow

## Branches
- Work only on a branch the orchestrator assigned to you. Its name is `<agent>/<folder>`, for example `claude/projects` or `antigravity/task-board`.
- Never commit to `main` or to a branch you do not own.
- Do not create a branch for exploration, audits or read-only work.
- One branch has one owner. Two agents never work in the same folder at the same time.
- Change only the paths your branch owns. If you find a problem elsewhere, report it to the orchestrator and do not fix it.

## Working directory
- A local thread uses its own `git worktree`. A cloud session uses its own checkout. Never share a working directory.

## Commits
- Commit often on your own branch.
- Message: `<type>: <subject>`, lower case, no full stop, at most 60 characters, no body. Types: feat, fix, refactor, test, build, ci, chore, docs.
- No commentary, no reasoning, no progress notes in commit messages.

## Pull requests
- Rebase on `main` and run every gate before opening.
- Open one only when the branch holds a complete change: a whole feature folder or user-visible behavior, one cross-folder refactor, or one new or changed gate.
- Never open one for partial work, work in progress or cosmetic edits.
- One open pull request per branch. The branch is deleted after merge.
- The description lists gates passed and invariants verified. It never cites lines changed, diff size or file counts.
