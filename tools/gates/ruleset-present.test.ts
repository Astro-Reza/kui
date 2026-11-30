import { test } from "vitest";
import { check, original, proveGate } from "./harness.ts";
import { json, path } from "./policy-fixture.ts";

interface Ruleset {
  readonly rules: readonly { readonly type: string; readonly parameters?: Record<string, unknown> }[];
  readonly [key: string]: unknown;
}

const committed = JSON.parse(original(".github/rulesets/main.json")) as Ruleset;

const live = { ...committed, id: 7, source: "Astro-Reza/kui", source_type: "Repository" };

const relaxed = {
  ...live,
  rules: committed.rules.map((rule) =>
    rule.type === "pull_request"
      ? { ...rule, parameters: { ...rule.parameters, allowed_merge_methods: ["merge", "squash", "rebase"] } }
      : rule,
  ),
};

test("ruleset-present fails on a ruleset JSON that differs from the live one", () => {
  proveGate({
    id: "ruleset-present",
    clean: json("ruleset.json", live),
    violations: [
      json("ruleset.json", relaxed),
      json("ruleset.json", {
        ...live,
        rules: committed.rules.filter((rule) => rule.type !== "non_fast_forward"),
      }),
    ],
    commands: [check("ruleset-present", { KUI_LIVE_RULESET: path("ruleset.json") })],
    marker: "[ruleset-present]",
  });
});
