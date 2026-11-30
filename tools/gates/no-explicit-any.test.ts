import { test } from "vitest";
import { cleanCoreProbe, coreProbe, eslint } from "./fixtures.ts";
import { proveGate } from "./harness.ts";

test("no-explicit-any fails on let x: any", () => {
  proveGate({
    id: "no-explicit-any",
    clean: cleanCoreProbe,
    violations: [{ [coreProbe]: "let x: any = 1;\nx = 2;\n\nexport const probe = x;\n" }],
    commands: [eslint(coreProbe)],
    marker: "@typescript-eslint/no-explicit-any",
  });
});
