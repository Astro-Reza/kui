import { test } from "vitest";
import { check, proveGate } from "./harness.ts";

const corrections = "gates/corrections.json";

test("corrections-gated fails on an entry naming an unknown gate id", () => {
  proveGate({
    id: "corrections-gated",
    clean: {
      [corrections]: `${JSON.stringify([{ correction: "a timer hid a race", gate: "no-timers" }], null, 2)}\n`,
    },
    violations: [
      {
        [corrections]: `${JSON.stringify([{ correction: "a timer hid a race", gate: "no-such-gate" }], null, 2)}\n`,
      },
      {
        [corrections]: `${JSON.stringify([{ correction: "worked in two folders", gate: null }], null, 2)}\n`,
      },
    ],
    commands: [check("corrections-gated")],
    marker: "[corrections-gated]",
  });
});
