import { test } from "vitest";
import { eslint } from "./fixtures.ts";
import { proveGate } from "./harness.ts";

const actions = "src/web/features/projects/actions.ts";

const guard = "const adminAction = <T>(run: T): T => run;\n";

test("INV-S1 action-through-guard fails on a bare use server export", () => {
  proveGate({
    id: "action-through-guard",
    clean: {
      [actions]: `"use server";\n\n${guard}\nexport const save = adminAction((): Promise<void> => Promise.resolve());\n`,
    },
    violations: [
      { [actions]: '"use server";\n\nexport const save = (): Promise<void> => Promise.resolve();\n' },
      {
        [actions]:
          '"use server";\n\nexport function save(): Promise<void> {\n  return Promise.resolve();\n}\n',
      },
    ],
    commands: [eslint(actions)],
    marker: "[action-through-guard]",
  });
});
