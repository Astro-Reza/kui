import { test } from "vitest";
import { cleanCoreProbe, coreProbe, eslint } from "./fixtures.ts";
import { proveGate } from "./harness.ts";

test("no-polling fails on refetchInterval: 1000", () => {
  proveGate({
    id: "no-polling",
    clean: cleanCoreProbe,
    violations: [{ [coreProbe]: "export const probe = { refetchInterval: 1000 };\n" }],
    commands: [eslint(coreProbe)],
    marker: "[no-polling]",
  });
});
