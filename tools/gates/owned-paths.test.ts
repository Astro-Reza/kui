import { test } from "vitest";
import { check, proveGate } from "./harness.ts";
import { json, lines, path } from "./policy-fixture.ts";

const base = json("base-ownership.json", {
  "claude/projects": {
    owner: "claude",
    paths: ["src/web/features/projects/**", "src/web/package.json"],
  },
});

const feature = "src/web/features/projects/index.ts";

test("owned-paths fails on a change outside the branch's paths and on a lockfile change without an owned manifest", () => {
  proveGate({
    id: "owned-paths",
    clean: { ...base, ...lines("changed.txt", [feature, "src/web/package.json", "pnpm-lock.yaml"]) },
    violations: [
      lines("changed.txt", [feature, "src/core/shared/index.ts"]),
      lines("changed.txt", [feature, "pnpm-lock.yaml"]),
      lines("changed.txt", [feature, "src/core/package.json", "pnpm-lock.yaml"]),
    ],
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
