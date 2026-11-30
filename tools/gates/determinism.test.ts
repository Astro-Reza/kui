import { test } from "vitest";
import { cleanCoreProbe, coreProbe, eslint } from "./fixtures.ts";
import { proveGate } from "./harness.ts";

test("determinism fails on Date.now() and Math.random() in src", () => {
  proveGate({
    id: "determinism",
    clean: cleanCoreProbe,
    violations: [
      { [coreProbe]: "export const probe = Date.now();\n" },
      { [coreProbe]: "export const probe = Math.random();\n" },
      { [coreProbe]: "export const probe = new Date();\n" },
    ],
    commands: [eslint(coreProbe)],
    marker: "[determinism]",
  });
});
