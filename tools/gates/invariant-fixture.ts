import type { FileSet } from "./harness.ts";

const ids = ["INV-E1", "INV-E2", "INV-E3", "INV-E4", "INV-E5", "INV-E6"];

export const enrollmentOwner: FileSet = { "src/core/enrollment/index.ts": "export const enrollment = 1;\n" };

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
