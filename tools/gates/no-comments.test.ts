import { test } from "vitest";
import { cleanCoreProbe, coreProbe, eslint } from "./fixtures.ts";
import { proveGate } from "./harness.ts";

test("no-comments fails on line and block comments in TypeScript", () => {
  proveGate({
    id: "no-comments",
    clean: cleanCoreProbe,
    violations: [
      { [coreProbe]: "// explains the probe\nexport const probe = 1;\n" },
      { [coreProbe]: "/* explains the probe */\nexport const probe = 1;\n" },
    ],
    commands: [eslint(coreProbe)],
    marker: "local/no-comments",
  });
});
