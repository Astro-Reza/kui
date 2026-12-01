import { test } from "vitest";
import { depcruise } from "./depcruise.ts";
import { coreIndex, withLine } from "./fixtures.ts";
import { proveGate } from "./harness.ts";

test("core-not-to-web fails when a core file imports a web file", () => {
  proveGate({
    id: "core-not-to-web",
    clean: {},
    violations: [withLine(coreIndex, 'import "../../web/app/design-system/page";')],
    commands: [depcruise],
    marker: "core-not-to-web",
  });
});
