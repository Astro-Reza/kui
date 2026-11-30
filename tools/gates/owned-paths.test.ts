import { test } from "vitest";
import { check, proveGate } from "./harness.ts";
import { json, lines, path } from "./policy-fixture.ts";

const base = json("base-ownership.json", {
  "claude/projects": { owner: "claude", paths: ["src/web/features/projects/**"] },
});

test("owned-paths fails on a change outside the branch's paths", () => {
  proveGate({
    id: "owned-paths",
    clean: { ...base, ...lines("changed.txt", ["src/web/features/projects/index.ts"]) },
    violations: [lines("changed.txt", ["src/web/features/projects/index.ts", "src/core/shared/index.ts"])],
    commands: [
      check("owned-paths", {
        KUI_BASE_OWNERSHIP: path("base-ownership.json"),
        KUI_BRANCH: "claude/projects",
        KUI_CHANGED_FILES: path("changed.txt"),
      }),
    ],
    marker: "[owned-paths]",
  });
});
