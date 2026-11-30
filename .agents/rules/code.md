# Code

## No comments
- No comments in any source, style or config file the linter reads. Names and tests carry the meaning.
- No `eslint-disable`, `@ts-ignore`, `@ts-expect-error` or `@ts-nocheck`.

## Root causes only
- Never hide a symptom with a timer, sleep, retry, polling loop, `waitForTimeout`, or a widened type.
- Find why the failure happens and fix that. If the cause is in a folder you do not own, report it.
- A "Try again" button that the user clicks is allowed. Automatic retries are not.

## Design tokens
- Every color, font, size, spacing, radius, border width and shadow comes from `src/web/design-system/tokens`. No literal values elsewhere.
- Reuse a design-system component before writing a new one. A new shared component goes to `design-system`, not into a feature.

## Gates
- Never weaken lint, type or test settings to get a change through. A gate change is its own branch and pull request.
- Every dependency needs a reason in TSD section 3, added in the same pull request.

## Behavior
- Implement only what the PRD and DESIGN.md describe. For anything else, ask, or add an assumption to the PRD and flag it in the pull request.
- Every state the design shows, plus empty, loading and error, is implemented.
- Domain errors are returned as values from `src/core`, never thrown.
