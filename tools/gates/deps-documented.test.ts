import { test } from "vitest";
import { check, original, proveGate } from "./harness.ts";

const manifest = "src/web/package.json";

const withDependency = (): string => {
  const json = JSON.parse(original(manifest)) as { dependencies?: Record<string, string> };
  json.dependencies = { ...json.dependencies, "left-pad": "1.3.0" };
  return `${JSON.stringify(json, null, 2)}\n`;
};

test("deps-documented fails on a dependency missing from TSD section 3", () => {
  proveGate({
    id: "deps-documented",
    clean: {},
    violations: [{ [manifest]: withDependency() }],
    commands: [check("deps-documented")],
    marker: "[deps-documented]",
  });
});
