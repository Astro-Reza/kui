import { test } from "vitest";
import { check, proveGate } from "./harness.ts";
import { enrollmentOwner, enrollmentTests } from "./invariant-fixture.ts";

test("invariant-kind fails on a Property invariant tested without fast-check", () => {
  proveGate({
    id: "invariant-kind",
    clean: { ...enrollmentOwner, ...enrollmentTests(true) },
    violations: [enrollmentTests(false)],
    commands: [check("invariant-kind")],
    marker: "[invariant-kind]",
  });
});
