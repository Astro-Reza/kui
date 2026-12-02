import fc from "fast-check";
import { describe, expect, expectTypeOf, test } from "vitest";
import { withoutPurgeable } from "../admin/snapshot";
import { addDays, cancelledRetentionDays, projectId, taskId, type Instant, type LocalDate } from "../shared";
import { purgeableTasks, retainedTasks } from "./retention";
import { createTask, isPurgeable, reactivateTask, setBacklogReason, type Task } from "./task";

const now = "2027-12-01T00:00:00.000Z" as Instant;
const day0 = "2027-12-01" as LocalDate;
const made = createTask(
  taskId("t1"),
  {
    projectId: projectId("p1"),
    title: "Poster",
    category: "general",
    dueOn: "2027-12-20" as LocalDate,
    points: 5,
    spots: 2,
  },
  [],
  now,
);
if (!made.ok) throw new Error("setup");
const open: Task = made.value;

const cancelledOn = (when: LocalDate): Task => {
  const result = setBacklogReason(open, "cancelled", when, now);
  if (!result.ok) throw new Error("setup");
  return result.value;
};

describe("cancelled task retention", () => {
  test("INV-T7 cancelling sets cancelledAt to today and keeps it when cancelled again", () => {
    const cancelled = cancelledOn(day0);
    expect(cancelled).toMatchObject({ backlogReason: "cancelled", cancelledAt: day0 });
    const again = setBacklogReason(cancelled, "cancelled", addDays(day0, 9), now);
    expect(again.ok && again.value.cancelledAt).toBe(day0);
  });

  test("INV-T7 reactivating within thirty days sets reason none and clears cancelledAt", () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: cancelledRetentionDays - 1 }), (days) => {
        const cancelled = cancelledOn(day0);
        const result = reactivateTask(cancelled, addDays(day0, days), now);
        expect(result.ok && result.value).toEqual({ ...cancelled, backlogReason: "none", cancelledAt: null });
      }),
    );
  });

  test("INV-T7 reactivating after thirty days is refused and a task that is not cancelled cannot be reactivated", () => {
    fc.assert(
      fc.property(fc.integer({ min: cancelledRetentionDays, max: 400 }), (days) => {
        expect(reactivateTask(cancelledOn(day0), addDays(day0, days), now)).toEqual({
          ok: false,
          error: "expired",
        });
      }),
    );
    expect(reactivateTask(open, day0, now)).toEqual({ ok: false, error: "not_cancelled" });
    const held = setBacklogReason(open, "on_hold", day0, now);
    expect(held.ok && reactivateTask(held.value, day0, now)).toEqual({ ok: false, error: "not_cancelled" });
    const finished = { ...open, status: "finished", completedOn: day0 } as Task;
    expect(reactivateTask(finished, day0, now)).toEqual({ ok: false, error: "not_cancelled" });
  });

  test("INV-T7 reactivated and cancelled tasks start a fresh retention period", () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 29 }), fc.integer({ min: 0, max: 400 }), (first, gap) => {
        const back = reactivateTask(cancelledOn(day0), addDays(day0, first), now);
        if (!back.ok) throw new Error("setup");
        const later = addDays(day0, first + gap);
        const second = setBacklogReason(back.value, "cancelled", later, now);
        expect(second.ok && second.value.cancelledAt).toBe(later);
      }),
    );
  });

  test("INV-T8 a task is purgeable if and only if it is cancelled and thirty days have passed", () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 90 }), (days) => {
        expect(isPurgeable(cancelledOn(day0), addDays(day0, days))).toBe(days >= cancelledRetentionDays);
        expect(isPurgeable(open, addDays(day0, days))).toBe(false);
      }),
    );
  });

  test("INV-T8 purging never selects a task that is not purgeable", () => {
    const old = { ...cancelledOn(day0), id: taskId("t9") } as Task;
    const recent = { ...cancelledOn(addDays(day0, 20)), id: taskId("t2") } as Task;
    const today = addDays(day0, 31);
    expect(purgeableTasks([open, old, recent], today)).toEqual([old]);
    expect(retainedTasks([open, old, recent], today)).toEqual([open, recent]);
  });

  test("INV-T8 a snapshot drops purgeable tasks together with their enrollments", () => {
    const old = { ...cancelledOn(day0), id: taskId("t9") } as Task;
    const snapshot = {
      users: [],
      projects: [{ id: open.projectId }],
      tasks: [open, old],
      enrollments: [
        { id: "e1", taskId: open.id },
        { id: "e2", taskId: old.id },
      ],
    } as unknown as Parameters<typeof withoutPurgeable>[0];
    const result = withoutPurgeable(snapshot, addDays(day0, 30));
    expect(result.tasks).toEqual([open]);
    expect(result.enrollments.map((e) => e.id)).toEqual(["e1"]);
  });

  test("INV-T2 the type ties cancelledAt to a cancelled backlog task", () => {
    type Base = Omit<Task, "status" | "backlogReason" | "completedOn" | "cancelledAt">;
    expectTypeOf<
      Base & { status: "backlog"; backlogReason: "cancelled"; completedOn: null; cancelledAt: null }
    >().not.toExtend<Task>();
    expectTypeOf<
      Base & { status: "backlog"; backlogReason: "none"; completedOn: null; cancelledAt: LocalDate }
    >().not.toExtend<Task>();
    expectTypeOf<
      Base & { status: "backlog"; backlogReason: "cancelled"; completedOn: null; cancelledAt: LocalDate }
    >().toExtend<Task>();
  });
});
