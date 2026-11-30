import { test } from "vitest";
import { check, proveGate } from "./harness.ts";

test("markdown-allowlist fails on notes.md at the root", () => {
  proveGate({
    id: "markdown-allowlist",
    clean: {},
    violations: [{ "notes.md": "# Notes\n" }],
    commands: [check("markdown-allowlist")],
    marker: "[markdown-allowlist]",
  });
});
