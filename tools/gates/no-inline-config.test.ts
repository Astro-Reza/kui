import { test } from "vitest";
import { cleanCoreProbe, coreProbe, eslint } from "./fixtures.ts";
import { proveGate } from "./harness.ts";

test("no-inline-config fails when a file tries to switch a rule off", () => {
  proveGate({
    id: "no-inline-config",
    clean: cleanCoreProbe,
    violations: [
      {
        [coreProbe]:
          "// eslint-disable-next-line @typescript-eslint/no-explicit-any\nexport const probe: any = 1;\n",
      },
    ],
    commands: [eslint(coreProbe)],
    marker: "noInlineConfig",
  });
});
