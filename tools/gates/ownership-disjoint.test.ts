import { test } from "vitest";
import { check, proveGate } from "./harness.ts";

const ownership = (second: string): string =>
  `${JSON.stringify(
    {
      "claude/tasks": { owner: "claude", paths: ["src/core/tasks/**"] },
      "antigravity/points": { owner: "antigravity", paths: [second] },
    },
    null,
    2,
  )}\n`;

test("ownership-disjoint fails on two branches owning src/core/**", () => {
  proveGate({
    id: "ownership-disjoint",
    clean: { "ownership.json": ownership("src/core/points/**") },
    violations: [{ "ownership.json": ownership("src/core/**") }],
    commands: [check("ownership-disjoint")],
    marker: "[ownership-disjoint]",
  });
});
