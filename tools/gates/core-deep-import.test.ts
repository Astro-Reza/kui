import { test } from "vitest";
import { bin, proveGate } from "./harness.ts";

const probe = "src/web/app/probe.ts";

test("core-deep-import fails when web reaches past a core module entry", () => {
  proveGate({
    id: "core-deep-import",
    clean: {
      [probe]:
        'import type { Result } from "@kui/core/shared";\n\nexport type Probe = Result<number, string>;\n',
    },
    violations: [
      {
        [probe]:
          'import type { Result } from "@kui/core/shared/index";\n\nexport type Probe = Result<number, string>;\n',
      },
    ],
    commands: [
      { ...bin("next", "typegen"), bin: "src/web/node_modules/.bin/next", cwd: "src/web" },
      bin("tsc", "-b", "src/web"),
    ],
    marker: "TS2307",
  });
});
