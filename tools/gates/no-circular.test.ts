import { test } from "vitest";
import { depcruise } from "./depcruise.ts";
import { coreIndex } from "./fixtures.ts";
import { original, proveGate } from "./harness.ts";

test("no-circular fails when two modules import each other", () => {
  proveGate({
    id: "no-circular",
    clean: {
      [coreIndex]: `${original(coreIndex)}\nexport { a } from "./a";\n`,
      "src/core/shared/a.ts": 'import { b } from "./b";\n\nexport const a = b + 1;\n',
      "src/core/shared/b.ts": "export const b = 1;\n",
    },
    violations: [{ "src/core/shared/b.ts": 'import { a } from "./a";\n\nexport const b = a + 1;\n' }],
    commands: [depcruise],
    marker: "no-circular",
  });
});
