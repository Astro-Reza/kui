import { test } from "vitest";
import { projectsFeature } from "./fixtures.ts";
import { check, proveGate } from "./harness.ts";

test("feature-shape fails on a feature folder without index.ts", () => {
  proveGate({
    id: "feature-shape",
    clean: projectsFeature,
    violations: [{ "src/web/features/projects/index.ts": null }],
    commands: [check("feature-shape")],
    marker: "[feature-shape]",
  });
});
