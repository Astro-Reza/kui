import { test } from "vitest";
import { check, proveGate } from "./harness.ts";
import { json, path } from "./policy-fixture.ts";

const base = json("base-ownership.json", {
  "claude/projects": { owner: "claude", paths: ["src/web/features/projects/**"] },
});

const run = check("branch-name", {
  KUI_BASE_OWNERSHIP: path("base-ownership.json"),
  KUI_BRANCH: "claude/projects",
});

test("branch-name fails on feature/x and on a valid name missing from ownership.json", () => {
  proveGate({
    id: "branch-name",
    clean: base,
    violations: [
      json("base-ownership.json", {
        "feature/x": { owner: "claude", paths: ["src/web/features/projects/**"] },
      }),
      json("base-ownership.json", {
        "claude/task-board": { owner: "claude", paths: ["src/web/features/task-board/**"] },
      }),
    ],
    commands: [run],
    marker: "[branch-name]",
  });
});
