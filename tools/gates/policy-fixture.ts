import type { FileSet } from "./harness.ts";

const fixtureDirectory = "policy-fixture";

export const event = (title: string, body: string): FileSet => ({
  [`${fixtureDirectory}/event.json`]: `${JSON.stringify({ pull_request: { number: 1, title, body } })}\n`,
});

export const lines = (name: string, values: readonly string[]): FileSet => ({
  [`${fixtureDirectory}/${name}`]: `${values.join("\n")}\n`,
});

export const json = (name: string, value: unknown): FileSet => ({
  [`${fixtureDirectory}/${name}`]: `${JSON.stringify(value, null, 2)}\n`,
});

export const path = (name: string): string => `${fixtureDirectory}/${name}`;

export const goodBody = "## Gates passed\n\nAll required jobs.\n\n## Invariants verified\n\nNone touched.\n";
