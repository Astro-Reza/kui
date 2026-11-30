import { test } from "vitest";
import { eslint, projectsFeature } from "./fixtures.ts";
import { proveGate } from "./harness.ts";

const probe = "src/web/app/probe.ts";

test("feature-public-entry fails on an import of features/x/Foo.tsx from outside", () => {
  proveGate({
    id: "feature-public-entry",
    clean: { ...projectsFeature, [probe]: 'export { Projects } from "../features/projects";\n' },
    violations: [{ [probe]: 'export { Projects } from "../features/projects/Projects";\n' }],
    commands: [eslint(probe)],
    marker: "[feature-public-entry]",
  });
});
