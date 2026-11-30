import { test } from "vitest";
import { coreIndex } from "./fixtures.ts";
import { bin, original, proveGate } from "./harness.ts";

const pick = "src/core/shared/pick.ts";

const pickTest = [
  'import { expect, test } from "vitest";',
  'import { pick } from "./pick";',
  "",
  'test("pick takes the first value when the flag is set", () => {',
  "  expect(pick(true)).toBe(1);",
  "});",
  "",
].join("\n");

test("coverage-core fails on an untested branch in core", () => {
  proveGate({
    id: "coverage-core",
    clean: {
      [coreIndex]: `${original(coreIndex)}\nexport { pick } from "./pick";\n`,
      [pick]: "export const pick = (flag: boolean): number => (flag ? 1 : 2);\n",
      "src/core/shared/pick.test.ts": `${pickTest}\ntest("pick takes the second value otherwise", () => {\n  expect(pick(false)).toBe(2);\n});\n`,
    },
    violations: [{ "src/core/shared/pick.test.ts": pickTest }],
    commands: [bin("vitest", "run", "--project", "core", "--coverage")],
    marker: "Coverage for branches",
  });
});
