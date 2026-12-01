import { test } from "vitest";
import { check, proveGate } from "./harness.ts";
import { enrollmentOwner, enrollmentTests, tasksOwner, tasksTests } from "./invariant-fixture.ts";

test("invariant-kind fails on a Property invariant tested without fast-check and a Type invariant without a negative type assertion", () => {
  proveGate({
    id: "invariant-kind",
    clean: { ...enrollmentOwner, ...enrollmentTests(true), ...tasksOwner, ...tasksTests(true) },
    violations: [enrollmentTests(false), tasksTests(false)],
    commands: [check("invariant-kind")],
    marker: "[invariant-kind]",
  });
});
