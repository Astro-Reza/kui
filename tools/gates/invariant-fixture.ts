import type { FileSet } from "./harness.ts";

const ids = ["INV-E1", "INV-E2", "INV-E3", "INV-E4", "INV-E5", "INV-E6"];

export const enrollmentOwner: FileSet = {
  "src/core/enrollment": null,
  "src/core/enrollment/index.ts": "export const enrollment = 1;\n",
};

export const enrollmentTests = (withFastCheck: boolean, only: readonly string[] = ids): FileSet => ({
  "src/core/enrollment/enrollment.test.ts": [
    ...(withFastCheck ? ['import fc from "fast-check";'] : []),
    'import { expect, test } from "vitest";',
    'import { enrollment } from "./index";',
    "",
    ...only.map((id) =>
      withFastCheck
        ? `test("${id} holds", () => {\n  fc.assert(fc.property(fc.nat(), () => enrollment === 1));\n});\n`
        : `test("${id} holds", () => {\n  expect(enrollment).toBe(1);\n});\n`,
    ),
  ].join("\n"),
});

const taskIds = ["INV-T1", "INV-T1a", "INV-T4", "INV-T5"];

export const tasksOwner: FileSet = {
  "src/core/tasks": null,
  "src/core/tasks/index.ts": [
    "export type Task =",
    '  | { readonly status: "backlog"; readonly backlogReason: "blocked" }',
    '  | { readonly status: "finished"; readonly backlogReason: "none" };',
    "",
  ].join("\n"),
};

export const tasksTests = (withTypeAssertion: boolean): FileSet => ({
  "src/core/tasks/tasks.test.ts": [
    'import fc from "fast-check";',
    withTypeAssertion ? 'import { expectTypeOf, test } from "vitest";' : 'import { test } from "vitest";',
    'import type { Task } from "./index";',
    "",
    ...taskIds.map(
      (id) => `test("${id} holds", () => {\n  fc.assert(fc.property(fc.nat(), () => true));\n});\n`,
    ),
    ...["INV-T2", "INV-T3"].map((id) =>
      withTypeAssertion
        ? `test("${id} holds", () => {\n  expectTypeOf<{ status: "finished"; backlogReason: "blocked" }>().not.toExtend<Task>();\n  fc.assert(fc.property(fc.nat(), () => true));\n});\n`
        : `test("${id} holds", () => {\n  const task: Task = { status: "finished", backlogReason: "none" };\n  fc.assert(fc.property(fc.nat(), () => task.status === "finished"));\n});\n`,
    ),
  ].join("\n"),
});
