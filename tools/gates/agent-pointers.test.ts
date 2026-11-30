import { test } from "vitest";
import { check, original, proveGate } from "./harness.ts";

test("agent-pointers fails when CLAUDE.md is a regular file", () => {
  proveGate({
    id: "agent-pointers",
    clean: {},
    violations: [{ "CLAUDE.md": original("AGENTS.md") }],
    commands: [check("agent-pointers")],
    marker: "[agent-pointers]",
  });
});
