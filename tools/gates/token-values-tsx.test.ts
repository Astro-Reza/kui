import { test } from "vitest";
import { eslint } from "./fixtures.ts";
import { proveGate } from "./harness.ts";

const component = "src/web/app/probe.tsx";

const body = (attribute: string): string =>
  `export function Probe() {\n  return <p${attribute}>Probe</p>;\n}\n`;

test('INV-D1 token-values-tsx fails on style={{ color: "#fff" }}', () => {
  proveGate({
    id: "token-values-tsx",
    clean: { [component]: body("") },
    violations: [{ [component]: body(' style={{ color: "#fff" }}') }],
    commands: [eslint(component)],
    marker: "[token-values-tsx]",
  });
});
