import { test } from "vitest";
import { bin, proveGate } from "./harness.ts";
import { cleanCoreProbe, coreProbe } from "./fixtures.ts";

test("core-no-dom fails when core reads document", () => {
  proveGate({
    id: "core-no-dom",
    clean: cleanCoreProbe,
    violations: [{ [coreProbe]: "export const probe = document.title;\n" }],
    commands: [bin("tsc", "-b", "src/core")],
    marker: "'document'",
  });
});
