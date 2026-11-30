import { test } from "vitest";
import { bin, proveGate } from "./harness.ts";
import { cleanCoreProbe, coreProbe } from "./fixtures.ts";

test("core-no-react fails when core imports react", () => {
  proveGate({
    id: "core-no-react",
    clean: cleanCoreProbe,
    violations: [
      { [coreProbe]: 'import { createElement } from "react";\n\nexport const probe = createElement;\n' },
    ],
    commands: [bin("tsc", "-b", "src/core")],
    marker: "'react'",
  });
});
