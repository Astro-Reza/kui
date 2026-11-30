import { test } from "vitest";
import { coreIndex } from "./fixtures.ts";
import { bin, original, proveGate } from "./harness.ts";

const internal = "src/core/shared/internal.ts";

test("knip fails on an unused export", () => {
  proveGate({
    id: "knip",
    clean: {
      [coreIndex]: `${original(coreIndex)}\nexport { used } from "./internal";\n`,
      [internal]: "export const used = 1;\n",
    },
    violations: [{ [internal]: "export const used = 1;\n\nexport const unused = 2;\n" }],
    commands: [bin("knip")],
    marker: "Unused exports",
  });
});
