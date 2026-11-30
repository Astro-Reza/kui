import { test } from "vitest";
import { check, proveGate } from "./harness.ts";
import { enrollmentOwner, enrollmentTests } from "./invariant-fixture.ts";

test("invariants-covered fails on an owned invariant without a test", () => {
  proveGate({
    id: "invariants-covered",
    clean: { ...enrollmentOwner, ...enrollmentTests(true) },
    violations: [enrollmentTests(true, ["INV-E1", "INV-E2", "INV-E3", "INV-E4", "INV-E5"])],
    commands: [check("invariants-covered")],
    marker: "[invariants-covered] INV-E6",
  });
});
