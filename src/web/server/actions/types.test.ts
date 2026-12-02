import type { VolunteerInputError } from "@kui/core/people";
import type { ProjectInputError } from "@kui/core/projects";
import { expectTypeOf, test } from "vitest";
import type { GuardError } from "./guard";
import type { createProject, reactivateProject, setProjectStatus } from "./projects";
import type {
  advanceTask,
  createTask,
  reactivateTask,
  reviewEnrollment,
  setBacklogReason,
  setTaskPoints,
} from "./tasks";
import type { addVolunteer, archiveVolunteers, updateVolunteer } from "./volunteers";

type ErrorOf<F extends (raw: unknown) => Promise<unknown>> =
  Awaited<ReturnType<F>> extends infer R
    ? R extends { readonly ok: false; readonly error: infer E }
      ? E
      : never
    : never;

test("action errors stay literal unions the UI can map exhaustively", () => {
  expectTypeOf<ErrorOf<typeof addVolunteer>>().toEqualTypeOf<VolunteerInputError | GuardError>();
  expectTypeOf<ErrorOf<typeof updateVolunteer>>().toEqualTypeOf<
    VolunteerInputError | "not_found" | GuardError
  >();
  expectTypeOf<ErrorOf<typeof archiveVolunteers>>().toEqualTypeOf<"not_found" | GuardError>();
  expectTypeOf<ErrorOf<typeof createProject>>().toEqualTypeOf<ProjectInputError | GuardError>();
  expectTypeOf<ErrorOf<typeof reactivateProject>>().toEqualTypeOf<
    "not_cancelled" | "expired" | "not_found" | GuardError
  >();
  expectTypeOf<ErrorOf<typeof setProjectStatus>>().toEqualTypeOf<
    "illegal_transition" | "not_found" | GuardError
  >();
  expectTypeOf<ErrorOf<typeof advanceTask>>().toEqualTypeOf<
    "on_hold" | "cancelled" | "already_finished" | "not_found" | GuardError
  >();
  expectTypeOf<ErrorOf<typeof setBacklogReason>>().toEqualTypeOf<
    "not_backlog" | "cancelled" | "not_found" | GuardError
  >();
  expectTypeOf<ErrorOf<typeof reactivateTask>>().toEqualTypeOf<
    "not_cancelled" | "expired" | "not_found" | GuardError
  >();
  expectTypeOf<ErrorOf<typeof setTaskPoints>>().toEqualTypeOf<
    "finished" | "invalid_points" | "not_found" | GuardError
  >();
  expectTypeOf<ErrorOf<typeof reviewEnrollment>>().toEqualTypeOf<
    "not_admin" | "not_in_review" | "not_found" | GuardError
  >();
  expectTypeOf<ErrorOf<typeof createTask>>().toEqualTypeOf<
    "invalid_title" | "invalid_category" | "invalid_points" | "invalid_spots" | "not_found" | GuardError
  >();
});
