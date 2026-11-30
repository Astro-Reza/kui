import { test } from "vitest";
import { cleanCoreProbe, coreProbe } from "./fixtures.ts";
import { bin, proveGate } from "./harness.ts";

test("format fails on a misformatted file", () => {
  proveGate({
    id: "format",
    clean: cleanCoreProbe,
    violations: [{ [coreProbe]: "export   const probe=1\n" }],
    commands: [bin("prettier", "--check", coreProbe)],
    marker: "Code style issues",
  });
});
