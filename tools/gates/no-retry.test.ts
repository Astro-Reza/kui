import { test } from "vitest";
import { cleanCoreProbe, coreProbe, eslint } from "./fixtures.ts";
import { proveGate } from "./harness.ts";

const loop = [
  "export const probe = async (load: () => Promise<number>): Promise<number> => {",
  "  for (let attempt = 0; attempt < 3; attempt++) {",
  "    try {",
  "      return await load();",
  "    } catch {",
  "      continue;",
  "    }",
  "  }",
  "  return 0;",
  "};",
  "",
].join("\n");

test("no-retry fails on a counter loop around await with a catch", () => {
  proveGate({
    id: "no-retry",
    clean: cleanCoreProbe,
    violations: [{ [coreProbe]: loop }, { [coreProbe]: "export const withRetry = 3;\n" }],
    commands: [eslint(coreProbe)],
    marker: "[no-retry]",
  });
});
