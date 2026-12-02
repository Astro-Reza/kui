import fc from "fast-check";
import { describe, expect, expectTypeOf, test } from "vitest";
import { withoutPurgeable, type Snapshot } from "../admin/snapshot";
import { addDays, cancelledRetentionDays, projectId, taskId, type Instant, type LocalDate } from "../shared";
import type { Task } from "../tasks/task";
import {
  createProject,
  isProjectPurgeable,
  reactivateProject,
  setProjectStatus,
  type Project,
  type ProjectStatus,
} from "./project";
import { purgeableProjects, retainedProjects } from "./retention";

const now = "2027-12-01T00:00:00.000Z" as Instant;
const day0 = "2027-12-01" as LocalDate;
const made = createProject(
  projectId("p1"),
  {
    title: "Camp",
    type: "camp",
    startsOn: "2027-12-10" as LocalDate,
    endsOn: "2027-12-20" as LocalDate,
    pointsTarget: 40,
  },
  now,
);
if (!made.ok) throw new Error("setup");
const planned: Project = made.value;

const to = (project: Project, status: ProjectStatus, today: LocalDate): Project => {
  const result = setProjectStatus(project, status, today, now);
  if (!result.ok) throw new Error("setup");
  return result.value;
};

const cancelledOn = (when: LocalDate, from: Project = planned): Project => to(from, "cancelled", when);

describe("cancelled project retention", () => {
  test("INV-T9 cancelling from any non-finished status sets cancelledAt to today", () => {
    const started = to(planned, "in_progress", day0);
    const held = to(planned, "on_hold", day0);
    for (const from of [planned, started, held])
      expect(cancelledOn(day0, from)).toMatchObject({
        status: "cancelled",
        heldFrom: null,
        cancelledAt: day0,
      });
  });

  test("INV-T9 reactivating within thirty days returns the project to planned and clears cancelledAt", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: cancelledRetentionDays - 1 }),
        fc.constantFrom("planned" as const, "in_progress" as const, "on_hold" as const),
        (days, before) => {
          const from = before === "planned" ? planned : to(planned, before, day0);
          const cancelled = cancelledOn(day0, from);
          const result = reactivateProject(cancelled, addDays(day0, days), now);
          expect(result.ok && result.value).toEqual({
            ...cancelled,
            status: "planned",
            heldFrom: null,
            cancelledAt: null,
          });
        },
      ),
    );
  });

  test("INV-T9 reactivating after thirty days is refused and only a cancelled project can be reactivated", () => {
    fc.assert(
      fc.property(fc.integer({ min: cancelledRetentionDays, max: 400 }), (days) => {
        expect(reactivateProject(cancelledOn(day0), addDays(day0, days), now)).toEqual({
          ok: false,
          error: "expired",
        });
      }),
    );
    for (const project of [planned, to(planned, "in_progress", day0), to(planned, "on_hold", day0)])
      expect(reactivateProject(project, day0, now)).toEqual({ ok: false, error: "not_cancelled" });
    const finished = { ...planned, status: "finished" } as Project;
    expect(reactivateProject(finished, day0, now)).toEqual({ ok: false, error: "not_cancelled" });
  });

  test("INV-T9 setting a status on a cancelled project is refused", () => {
    const cancelled = cancelledOn(day0);
    expect(setProjectStatus(cancelled, "planned", day0, now)).toEqual({
      ok: false,
      error: "illegal_transition",
    });
  });

  test("INV-T10 a project is purgeable if and only if it is cancelled and thirty days have passed", () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 90 }), (days) => {
        const today = addDays(day0, days);
        expect(isProjectPurgeable(cancelledOn(day0), today)).toBe(days >= cancelledRetentionDays);
        expect(isProjectPurgeable(planned, today)).toBe(false);
      }),
    );
  });

  test("INV-T10 purging never selects a project that is not purgeable", () => {
    const old = { ...cancelledOn(day0), id: projectId("p9") } as Project;
    const recent = { ...cancelledOn(addDays(day0, 20)), id: projectId("p8") } as Project;
    const today = addDays(day0, 31);
    expect(purgeableProjects([planned, old, recent], today)).toEqual([old]);
    expect(retainedProjects([planned, old, recent], today)).toEqual([planned, recent]);
  });

  test("INV-T10 a snapshot drops a purgeable project with its tasks and their enrollments", () => {
    const old = { ...cancelledOn(day0), id: projectId("p9") } as Project;
    const keep = { id: taskId("t1"), projectId: planned.id } as Task;
    const gone = { id: taskId("t2"), projectId: old.id } as Task;
    const snapshot = {
      users: [],
      projects: [planned, old],
      tasks: [keep, gone],
      enrollments: [
        { id: "e1", taskId: keep.id },
        { id: "e2", taskId: gone.id },
      ],
    } as unknown as Snapshot;
    const result = withoutPurgeable(snapshot, addDays(day0, 30));
    expect(result.projects).toEqual([planned]);
    expect(result.tasks).toEqual([keep]);
    expect(result.enrollments.map((e) => e.id)).toEqual(["e1"]);
  });

  test("INV-T6 the type ties cancelledAt to a cancelled project", () => {
    type Base = Omit<Project, "status" | "heldFrom" | "cancelledAt">;
    expectTypeOf<Base & { status: "cancelled"; heldFrom: null; cancelledAt: null }>().not.toExtend<Project>();
    expectTypeOf<
      Base & { status: "planned"; heldFrom: null; cancelledAt: LocalDate }
    >().not.toExtend<Project>();
    expectTypeOf<
      Base & { status: "cancelled"; heldFrom: null; cancelledAt: LocalDate }
    >().toExtend<Project>();
  });
});
