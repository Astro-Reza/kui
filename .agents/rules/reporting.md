# Reporting

## Progress
- Report by gates passed and invariants verified, and say what was not verified.
- Never use lines of code, diff size or file counts as a measure, a threshold or a progress report.

## Corrections
- When a human or the verification layer corrects you, turn the correction into a gate: a lint rule, a type constraint, a test or a structural change.
- Record it in `gates/corrections.json` with the gate id.
- Use a prose rule only when no mechanical option exists. Record it with `"gate": null` and the reason, and word it as narrowly as possible.
