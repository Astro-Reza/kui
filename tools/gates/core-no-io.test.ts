import { test } from "vitest";
import { depcruise } from "./depcruise.ts";
import { coreIndex, withLine } from "./fixtures.ts";
import { proveGate } from "./harness.ts";

test("core-no-io fails when core imports a Node built-in", () => {
  proveGate({
    id: "core-no-io",
    clean: {},
    violations: [withLine(coreIndex, 'import "node:fs";')],
    commands: [depcruise],
    marker: "core-no-io",
  });
});
