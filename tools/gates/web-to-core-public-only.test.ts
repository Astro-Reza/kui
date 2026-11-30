import { test } from "vitest";
import { depcruise } from "./depcruise.ts";
import { coreIndex, withLine } from "./fixtures.ts";
import { original, proveGate } from "./harness.ts";

const tokens = "src/web/design-system/tokens/tokens.ts";

test("web-to-core-public-only fails when web imports a core internal by relative path", () => {
  proveGate({
    id: "web-to-core-public-only",
    clean: {
      "src/core/shared/internal.ts": "export const internal = 1;\n",
      [coreIndex]: `${original(coreIndex)}\nexport { internal } from "./internal";\n`,
    },
    violations: [withLine(tokens, 'import "../../../core/shared/internal";')],
    commands: [depcruise],
    marker: "web-to-core-public-only",
  });
});
