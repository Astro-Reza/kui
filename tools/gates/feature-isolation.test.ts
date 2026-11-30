import { test } from "vitest";
import { depcruise } from "./depcruise.ts";
import { projectsFeature, taskBoardFeature } from "./fixtures.ts";
import { proveGate } from "./harness.ts";

test("feature-isolation fails when features/projects imports features/task-board", () => {
  proveGate({
    id: "feature-isolation",
    clean: { ...projectsFeature, ...taskBoardFeature },
    violations: [
      {
        "src/web/features/projects/index.ts":
          'export { Projects } from "./Projects";\nexport { taskBoard } from "../task-board";\n',
      },
    ],
    commands: [depcruise],
    marker: "feature-isolation",
  });
});
