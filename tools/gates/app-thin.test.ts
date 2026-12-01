import { test } from "vitest";
import { depcruise } from "./depcruise.ts";
import { webPage, projectsFeature, withLine } from "./fixtures.ts";
import { proveGate } from "./harness.ts";

test("app-thin fails when web/app imports a feature's internal file", () => {
  proveGate({
    id: "app-thin",
    clean: projectsFeature,
    violations: [withLine(webPage, 'import "../../features/projects/Projects";')],
    commands: [depcruise],
    marker: "app-thin",
  });
});
