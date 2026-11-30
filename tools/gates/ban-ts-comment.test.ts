import { test } from "vitest";
import { cleanCoreProbe, coreProbe, eslint } from "./fixtures.ts";
import { proveGate } from "./harness.ts";

test("ban-ts-comment fails on @ts-expect-error", () => {
  proveGate({
    id: "ban-ts-comment",
    clean: cleanCoreProbe,
    violations: [{ [coreProbe]: '// @ts-expect-error\nexport const probe: number = "one";\n' }],
    commands: [eslint(coreProbe)],
    marker: "@typescript-eslint/ban-ts-comment",
  });
});
