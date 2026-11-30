import { test } from "vitest";
import { check, proveGate } from "./harness.ts";
import { path } from "./policy-fixture.ts";

const commits = path("commits.txt");

const messages = (...values: string[]): Record<string, string> => ({ [commits]: values.join("\0") });

test("commit-msg fails on 'Fixed the board.' and on a message with a body", () => {
  proveGate({
    id: "commit-msg",
    clean: messages(
      "feat: add the task board",
      "fix: keep enrolled tasks\n\nCo-Authored-By: Agent <agent@example.com>",
    ),
    violations: [messages("Fixed the board."), messages("feat: add the task board\n\nThis adds the board.")],
    commands: [check("commit-msg", { KUI_COMMITS: commits })],
    marker: "[commit-msg]",
  });
});
