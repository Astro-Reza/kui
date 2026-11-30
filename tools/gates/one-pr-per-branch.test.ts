import { test } from "vitest";
import { check, proveGate } from "./harness.ts";
import { json, path } from "./policy-fixture.ts";

test("one-pr-per-branch fails on a second open PR from the same head", () => {
  proveGate({
    id: "one-pr-per-branch",
    clean: json("prs.json", [{ number: 1 }]),
    violations: [json("prs.json", [{ number: 1 }, { number: 2 }])],
    commands: [check("one-pr-per-branch", { KUI_OPEN_PRS: path("prs.json"), KUI_BRANCH: "claude/projects" })],
    marker: "[one-pr-per-branch]",
  });
});
