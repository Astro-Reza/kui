import fc from "fast-check";
import { describe, expect, expectTypeOf, test } from "vitest";
import { projectId, taskId, type Instant, type LocalDate } from "../shared";
import {
  acceptsEnrollment,
  advanceTask,
  backlogReasons,
  byPosition,
  createTask,
  isCancelled,
  setBacklogReason,
  setPoints,
  taskStatuses,
  volunteerColumn,
  type Task,
  type TaskInput,
} from "./task";

const now = "2027-12-08T01:00:00.000Z" as Instant;
const today = "2027-12-08" as LocalDate;
const input: TaskInput = {
  projectId: projectId("p1"),
  title: " Design poster ",
  category: "media_design",
  dueOn: "2027-12-10" as LocalDate,
  points: 10,
  spots: 2,
};
const made = createTask(taskId("t1"), input, [], now);
if (!made.ok) throw new Error("setup");
const fresh: Task = made.value;

type Step =
  | { kind: "advance" }
  | { kind: "reason"; reason: (typeof backlogReasons)[number] }
  | { kind: "points"; points: number };

const step: fc.Arbitrary<Step> = fc.oneof(
  fc.constant({ kind: "advance" as const }),
  fc.constantFrom(...backlogReasons).map((reason) => ({ kind: "reason" as const, reason })),
  fc.integer({ min: -5, max: 50 }).map((points) => ({ kind: "points" as const, points })),
);

const apply = (
  task: Task,
  s: Step,
): ReturnType<typeof advanceTask> | ReturnType<typeof setBacklogReason> | ReturnType<typeof setPoints> => {
  switch (s.kind) {
    case "advance":
      return advanceTask(task, today, now);
    case "reason":
      return setBacklogReason(task, s.reason, today, now);
    case "points":
      return setPoints(task, s.points, now);
  }
};

const order = (task: Task): number => taskStatuses.indexOf(task.status);

const run = (
  steps: readonly Step[],
  check: (before: Task, s: Step, after: Task, ok: boolean) => void,
): void => {
  let task = fresh;
  for (const s of steps) {
    const result = apply(task, s);
    const after = result.ok ? result.value : task;
    check(task, s, after, result.ok);
    task = after;
  }
};

const steps = fc.array(step, { maxLength: 40 });

describe("task status machine", () => {
  test("INV-T1 status only moves forward", () => {
    fc.assert(
      fc.property(steps, (ss) => {
        run(ss, (before, _s, after) => {
          expect(order(after)).toBeGreaterThanOrEqual(order(before));
        });
      }),
    );
  });

  test("INV-T1a one status at a time, backlog advances only with reason none, a cancelled task is reactivated, not advanced", () => {
    fc.assert(
      fc.property(steps, (ss) => {
        run(ss, (before, s, after, ok) => {
          expect(order(after) - order(before)).toBeLessThanOrEqual(1);
          if (s.kind === "advance" && before.status === "backlog")
            expect(ok).toBe(before.backlogReason === "none");
          if (isCancelled(before) && s.kind === "advance") expect(ok).toBe(false);
          if (isCancelled(before) && s.kind === "reason") expect(ok).toBe(s.reason === "cancelled");
          if (isCancelled(before) && !ok) expect(after).toEqual(before);
          if (before.backlogReason === "on_hold" && s.kind === "reason") expect(ok).toBe(true);
        });
      }),
    );
  });

  test("INV-T2 backlogReason is none unless status is backlog", () => {
    fc.assert(
      fc.property(steps, (ss) => {
        run(ss, (_before, _s, after) => {
          if (after.status !== "backlog") expect(after.backlogReason).toBe("none");
        });
      }),
    );
  });

  test("INV-T3 completedOn is set if and only if status is finished", () => {
    fc.assert(
      fc.property(steps, (ss) => {
        run(ss, (_before, _s, after) => {
          expect(after.completedOn !== null).toBe(after.status === "finished");
        });
      }),
    );
  });

  test("INV-T4 points are a non-negative integer and change only before finished", () => {
    fc.assert(
      fc.property(steps, (ss) => {
        run(ss, (before, s, after, ok) => {
          expect(Number.isSafeInteger(after.points) && after.points >= 0).toBe(true);
          if (before.status === "finished") expect(after.points).toBe(before.points);
          if (s.kind === "points") expect(ok).toBe(before.status !== "finished" && s.points >= 0);
        });
      }),
    );
    expect(setPoints(fresh, 2.5, now)).toEqual({ ok: false, error: "invalid_points" });
  });

  test("INV-T5 an enrolled task shows under Enrolled while in backlog, otherwise under its status", () => {
    fc.assert(
      fc.property(steps, (ss) => {
        run(ss, (_before, _s, after) => {
          expect(volunteerColumn(after)).toBe(after.status === "backlog" ? "enrolled" : after.status);
        });
      }),
    );
  });

  test("advance reports why it cannot move", () => {
    const held = { ...fresh, backlogReason: "on_hold" } as Task;
    const cancelled = { ...fresh, backlogReason: "cancelled", cancelledAt: today } as Task;
    const finished = { ...fresh, status: "finished", backlogReason: "none", completedOn: today } as Task;
    expect(advanceTask(held, today, now)).toEqual({ ok: false, error: "on_hold" });
    expect(advanceTask(cancelled, today, now)).toEqual({ ok: false, error: "cancelled" });
    expect(advanceTask(finished, today, now)).toEqual({ ok: false, error: "already_finished" });
    expect(setBacklogReason(finished, "on_hold", today, now)).toEqual({ ok: false, error: "not_backlog" });
    expect(setBacklogReason(cancelled, "none", today, now)).toEqual({ ok: false, error: "cancelled" });
    expect(setPoints(finished, 3, now)).toEqual({ ok: false, error: "finished" });
  });
});

type Base = Omit<Task, "status" | "backlogReason" | "completedOn" | "cancelledAt">;

describe("task state types", () => {
  test("INV-T2 the type rejects a backlog reason outside backlog", () => {
    expectTypeOf<
      Base & { status: "preparation"; backlogReason: "on_hold"; completedOn: null; cancelledAt: null }
    >().not.toExtend<Task>();
    expectTypeOf<
      Base & { status: "finished"; backlogReason: "cancelled"; completedOn: LocalDate; cancelledAt: null }
    >().not.toExtend<Task>();
    expectTypeOf<
      Base & { status: "backlog"; backlogReason: "on_hold"; completedOn: null; cancelledAt: null }
    >().toExtend<Task>();
  });

  test("INV-T3 the type ties completedOn to finished", () => {
    expectTypeOf<
      Base & { status: "finished"; backlogReason: "none"; completedOn: null; cancelledAt: null }
    >().not.toExtend<Task>();
    expectTypeOf<
      Base & { status: "in_progress"; backlogReason: "none"; completedOn: LocalDate; cancelledAt: null }
    >().not.toExtend<Task>();
    expectTypeOf<
      Base & { status: "finished"; backlogReason: "none"; completedOn: LocalDate; cancelledAt: null }
    >().toExtend<Task>();
  });
});

describe("create task", () => {
  test("starts in backlog after the last sibling", () => {
    expect(fresh).toMatchObject({
      title: "Design poster",
      status: "backlog",
      backlogReason: "none",
      position: 0,
    });
    const second = createTask(taskId("t2"), input, [fresh, { ...fresh, position: 4 }], now);
    expect(second.ok && second.value.position).toBe(5);
    expect([{ ...fresh, position: 3 }, fresh].sort(byPosition).map((t) => t.position)).toEqual([0, 3]);
  });

  test("rejects invalid input", () => {
    const cases: [Partial<TaskInput>, string][] = [
      [{ title: " " }, "invalid_title"],
      [{ category: "hospitality" as never }, "invalid_category"],
      [{ points: -1 }, "invalid_points"],
      [{ spots: 0 }, "invalid_spots"],
      [{ spots: 1.5 }, "invalid_spots"],
    ];
    for (const [change, error] of cases) {
      expect(createTask(taskId("t"), { ...input, ...change }, [], now)).toEqual({ ok: false, error });
    }
  });

  test("accepts enrollment only in open backlog or preparation", () => {
    const states: Task[] = [
      fresh,
      { ...fresh, backlogReason: "on_hold" } as Task,
      { ...fresh, status: "preparation" } as Task,
      { ...fresh, status: "in_progress" } as Task,
    ];
    expect(states.map(acceptsEnrollment)).toEqual([true, false, true, false]);
  });
});
