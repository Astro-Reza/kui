import { test } from "vitest";
import { check, original, proveGate } from "./harness.ts";

const workflow = ".github/workflows/ci.yml";
const tsconfig = "src/core/tsconfig.json";

test("no-comments-config fails on a # comment in a workflow and a comment in tsconfig.json", () => {
  proveGate({
    id: "no-comments-config",
    clean: {},
    violations: [
      { [workflow]: `${original(workflow)}# explains the workflow\n` },
      { [tsconfig]: `// explains the project\n${original(tsconfig)}` },
    ],
    commands: [check("no-comments-config")],
    marker: "[no-comments-config]",
  });
});
