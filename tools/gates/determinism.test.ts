import { test } from "vitest";
import { cleanCoreProbe, coreProbe } from "./fixtures.ts";
import { bin, proveGate } from "./harness.ts";

const clock = "src/web/server/clock.ts";
const serverProbe = "src/web/server/probe.ts";

test("determinism fails on Date.now() and Math.random() in src, except the real clock in src/web/server/clock.ts", () => {
  proveGate({
    id: "determinism",
    clean: {
      ...cleanCoreProbe,
      [serverProbe]: "export const probe = 1;\n",
      [clock]:
        "export const now = (): number => Date.now();\n\nexport const today = (): Date => new Date();\n",
    },
    violations: [
      { [coreProbe]: "export const probe = Date.now();\n" },
      { [coreProbe]: "export const probe = Math.random();\n" },
      { [coreProbe]: "export const probe = new Date();\n" },
      { [serverProbe]: "export const probe = Date.now();\n" },
      { [clock]: "export const probe = Math.random();\n" },
    ],
    commands: [bin("eslint", "--max-warnings", "0", coreProbe, serverProbe, clock)],
    marker: "[determinism]",
  });
});
