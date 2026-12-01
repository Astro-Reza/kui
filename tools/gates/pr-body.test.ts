import { test } from "vitest";
import { check, proveGate } from "./harness.ts";
import { event, goodBody, lines, path } from "./policy-fixture.ts";

test("pr-body fails on a description saying +120 / -40 lines", () => {
  proveGate({
    id: "pr-body",
    clean: {
      ...event("feat: add the task board", goodBody),
      ...lines("changed.txt", ["src/web/app/design-system/page.tsx"]),
    },
    violations: [
      event("feat: add the task board", `${goodBody}\nThis is +120 / -40 lines.\n`),
      event("feat: add the task board", "## Gates passed\n\nAll required jobs.\n"),
      {
        ...event("feat: add the task board", goodBody),
        ...lines("changed.txt", ["tools/gates/harness.ts"]),
      },
    ],
    commands: [check("pr-body", { KUI_EVENT: path("event.json"), KUI_CHANGED_FILES: path("changed.txt") })],
    marker: "[pr-body]",
  });
});
