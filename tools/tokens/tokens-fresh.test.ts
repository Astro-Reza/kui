import { test } from "vitest";
import { check, original, proveGate } from "../gates/harness.ts";

const css = "src/web/design-system/tokens/tokens.css";

test("INV-D2 tokens-fresh fails on a hand edit in tokens.css", () => {
  proveGate({
    id: "tokens-fresh",
    clean: {},
    violations: [{ [css]: original(css).replace("#F4F4F4", "#F5F5F5") }],
    commands: [check("tokens-fresh")],
    marker: "[tokens-fresh]",
  });
});
