import { test } from "vitest";
import { bin, proveGate } from "./harness.ts";
import { cleanCoreProbe, coreProbe } from "./fixtures.ts";

test("types fails when a string is assigned to a number in core", () => {
  proveGate({
    id: "types",
    clean: cleanCoreProbe,
    violations: [{ [coreProbe]: 'export const probe: number = "one";\n' }],
    commands: [bin("tsc", "-b", "src/core")],
    marker: "TS2322",
  });
});
