import fc from "fast-check";
import { describe, expect, test } from "vitest";
import type { Enrollment } from "../enrollment/enrollment";
import type { User } from "../people/user";
import {
  addDays,
  enrollmentId,
  periodEnding,
  periodLength,
  previousPeriod,
  projectId,
  taskId,
  userId,
  type Instant,
  type LocalDate,
} from "../shared";
import type { Task } from "../tasks/task";
import {
  activeVolunteerCount,
  averagePointsPerWeek,
  compare,
  completedOnTime,
  confirmedPointsIn,
  tasksCompleted,
  weeklySeries,
} from "./metrics";

const now = "2027-12-08T01:00:00.000Z" as Instant;
const today = "2027-12-08" as LocalDate;
const kind = fc.constantFrom("4w" as const, "quarter" as const, "year" as const);

const finishedTask = (i: number, completed: LocalDate, due: LocalDate): Task => ({
  id: taskId(`t${String(i)}`),
  projectId: projectId("p1"),
  title: "T",
  category: "general",
  dueOn: due,
  points: 5,
  spots: 3,
  position: i,
  createdAt: now,
  updatedAt: now,
  status: "finished",
  backlogReason: "none",
  completedOn: completed,
  cancelledAt: null,
});

const tasksArb = fc
  .array(
    fc.record({ completed: fc.integer({ min: -800, max: 0 }), late: fc.integer({ min: -10, max: 10 }) }),
    {
      maxLength: 15,
    },
  )
  .map((rows) =>
    rows.map((r, i) => finishedTask(i, addDays(today, r.completed), addDays(today, r.completed + r.late))),
  );

describe("analytics", () => {
  test("INV-A1 completed-on-time is between 0 and 1, and undefined with no finished tasks", () => {
    fc.assert(
      fc.property(tasksArb, kind, (tasks, k) => {
        const period = periodEnding(k, today);
        const rate = completedOnTime(tasks, period);
        if (tasksCompleted(tasks, period) === 0) {
          expect(rate).toBeNull();
        } else {
          expect(rate).toBeGreaterThanOrEqual(0);
          expect(rate).toBeLessThanOrEqual(1);
        }
      }),
    );
    const open = { ...finishedTask(0, today, today), status: "in_progress", completedOn: null } as Task;
    expect(completedOnTime([open], periodEnding("4w", today))).toBeNull();
  });

  test("INV-A2 comparisons measure the previous period of the same length", () => {
    fc.assert(
      fc.property(tasksArb, kind, (tasks, k) => {
        const period = periodEnding(k, today);
        const seen: number[] = [];
        const result = compare(period, (p) => {
          seen.push(periodLength(p));
          return tasksCompleted(tasks, p);
        });
        expect(seen).toEqual([periodLength(period), periodLength(period)]);
        expect(result).toEqual({
          current: tasksCompleted(tasks, period),
          previous: tasksCompleted(tasks, previousPeriod(period)),
        });
      }),
    );
  });

  test("volunteer activity and weekly averages", () => {
    const period = periodEnding("4w", today);
    const u = (id: string): User => ({
      id: userId(id),
      role: "volunteer",
      division: "media_design",
      username: id,
      name: id,
      email: `${id}@unj.ac.id`,
      nim: null,
      position: "member",
      archivedAt: null,
    });
    const e = (id: string, user: string, patch: Partial<Enrollment>): Enrollment => ({
      id: enrollmentId(id),
      taskId: taskId("t1"),
      userId: userId(user),
      state: "enrolled",
      enrolledAt: "2027-01-01T00:00:00.000Z" as Instant,
      withdrawnAt: null,
      reviewedAt: null,
      reviewedBy: null,
      confirmedPoints: null,
      ...patch,
    });
    const enrollments = [
      e("e1", "u1", { state: "confirmed", reviewedAt: now, confirmedPoints: 28 }),
      e("e2", "u2", { state: "withdrawn", withdrawnAt: now }),
      e("e3", "u3", {}),
      e("e4", "ghost", { enrolledAt: now }),
    ];
    const volunteers = [u("u1"), u("u2"), u("u3")];
    expect(activeVolunteerCount(volunteers, enrollments, period)).toBe(2);
    expect(confirmedPointsIn(enrollments, period)).toBe(28);
    expect(averagePointsPerWeek(2, enrollments, period)).toBe(3.5);
    expect(averagePointsPerWeek(0, enrollments, period)).toBeNull();
    expect(weeklySeries(1, enrollments, period)).toEqual([0, 0, 0, 28]);
  });
});
