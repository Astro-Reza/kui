import { test } from "vitest";
import { check, proveGate } from "./harness.ts";
import { event, goodBody, path } from "./policy-fixture.ts";

test("pr-title fails on a pull request title over 60 characters", () => {
  proveGate({
    id: "pr-title",
    clean: event("feat: add the task board", goodBody),
    violations: [event("feat: add the task board with every column and every filter it needs", goodBody)],
    commands: [check("pr-title", { KUI_EVENT: path("event.json") })],
    marker: "[pr-title]",
  });
});
