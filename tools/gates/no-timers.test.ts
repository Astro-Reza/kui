import { test } from "vitest";
import { eslint, projectsFeature } from "./fixtures.ts";
import { proveGate } from "./harness.ts";

const entry = "src/web/features/projects/index.ts";

test("no-timers fails on setTimeout in a feature", () => {
  proveGate({
    id: "no-timers",
    clean: projectsFeature,
    violations: [
      { [entry]: 'export { Projects } from "./Projects";\n\nsetTimeout(() => undefined, 1);\n' },
      { [entry]: 'export { Projects } from "./Projects";\n\nwindow.setInterval(() => undefined, 1);\n' },
    ],
    commands: [eslint(entry)],
    marker: "[no-timers]",
  });
});
