import fc from "fast-check";
import { describe, expect, test } from "vitest";
import type { Enrollment } from "../enrollment/enrollment";
import { divisions, type User } from "../people/user";
import {
  enrollmentId,
  periodEnding,
  projectId,
  taskId,
  userId,
  type Instant,
  type LocalDate,
  type Period,
} from "../shared";
import type { Task } from "../tasks/task";
import { review, startReview } from "./review";
import { isConfirmedIn, performancePoints, pointsByUser, ranks } from "./totals";

const now = "2027-12-08T01:00:00.000Z" as Instant;
const today = "2027-12-08" as LocalDate;
const period: Period = periodEnding("4w", today);

const states = ["enrolled", "withdrawn", "in_review", "confirmed", "rejected"] as const;

const instantArb = fc
  .integer({ min: -60, max: 5 })
  .map((d) => new Date(Date.parse(now) + d * 86_400_000).toISOString() as Instant);

const enrollmentArb = fc
  .record({
    task: fc.nat({ max: 4 }),
    user: fc.nat({ max: 5 }),
    state: fc.constantFrom(...states),
    at: instantArb,
    points: fc.nat({ max: 30 }),
  })
  .map((r): Enrollment => ({
    id: enrollmentId(`e${String(r.task)}${String(r.user)}${r.state}`),
    taskId: taskId(`t${String(r.task)}`),
    userId: userId(`u${String(r.user)}`),
    state: r.state,
    enrolledAt: r.at,
    withdrawnAt: r.state === "withdrawn" ? r.at : null,
    reviewedAt: r.state === "confirmed" || r.state === "rejected" ? r.at : null,
    reviewedBy: r.state === "confirmed" || r.state === "rejected" ? userId("a1") : null,
    confirmedPoints: r.state === "confirmed" ? r.points : null,
  }));

const volunteer = (n: number, division: (typeof divisions)[number], archived: boolean): User => ({
  id: userId(`u${String(n)}`),
  role: "volunteer",
  division,
  username: `u${String(n)}`,
  name: `U${String(n)}`,
  email: `u${String(n)}@unj.ac.id`,
  nim: null,
  position: "member",
  archivedAt: archived ? now : null,
});

const volunteersArb = fc
  .array(fc.record({ division: fc.constantFrom(...divisions), archived: fc.boolean() }), { maxLength: 6 })
  .map((rows) => rows.map((r, i) => volunteer(i, r.division, r.archived)));

const task = (status: Task["status"], points: number): Task =>
  ({
    id: taskId("t0"),
    projectId: projectId("p1"),
    title: "T",
    category: "general",
    dueOn: today,
    points,
    spots: 9,
    position: 0,
    createdAt: now,
    updatedAt: now,
    status,
    backlogReason: "none",
    completedOn: status === "finished" ? today : null,
  }) as Task;

const base: Enrollment = {
  id: enrollmentId("e0"),
  taskId: taskId("t0"),
  userId: userId("u0"),
  state: "enrolled",
  enrolledAt: now,
  withdrawnAt: null,
  reviewedAt: null,
  reviewedBy: null,
  confirmedPoints: null,
};

const admin: User = { ...volunteer(9, "media_design", false), role: "admin", division: null };

describe("review", () => {
  test("INV-P1 enrollments enter in_review only when their task becomes finished", () => {
    fc.assert(
      fc.property(
        fc.array(enrollmentArb, { maxLength: 10 }),
        fc.constantFrom<Task["status"]>("backlog", "preparation", "in_progress", "finished"),
        (enrollments, status) => {
          const after = startReview(task(status, 5), enrollments);
          after.forEach((e, i) => {
            const before = enrollments[i];
            const moved =
              before?.state === "enrolled" && before.taskId === taskId("t0") && status === "finished";
            expect(e.state).toBe(moved ? "in_review" : before?.state);
          });
        },
      ),
    );
  });

  test("INV-P1 finishing moves only enrolled enrollments of that task into review", () => {
    const mine: Enrollment = { ...base, id: enrollmentId("a") };
    const other: Enrollment = { ...base, id: enrollmentId("b"), taskId: taskId("t9") };
    const gone: Enrollment = { ...base, id: enrollmentId("c"), state: "withdrawn" };
    expect(startReview(task("finished", 5), [mine, other, gone]).map((e) => e.state)).toEqual([
      "in_review",
      "enrolled",
      "withdrawn",
    ]);
    expect(startReview(task("in_progress", 5), [mine])).toEqual([mine]);
  });

  test("INV-P2 only an admin confirms or rejects, and confirmedPoints is fixed at the task points", () => {
    fc.assert(
      fc.property(
        enrollmentArb,
        fc.nat({ max: 50 }),
        fc.boolean(),
        fc.constantFrom("confirm" as const, "reject" as const),
        (e, pts, byAdmin, decision) => {
          const t = task("finished", pts);
          const actor = byAdmin ? admin : volunteer(1, "media_design", false);
          const result = review(e, t, actor, decision, now);
          if (!byAdmin) {
            expect(result).toEqual({ ok: false, error: "not_admin" });
            return;
          }
          if (e.state !== "in_review") {
            expect(result).toEqual({ ok: false, error: "not_in_review" });
            return;
          }
          expect(result.ok && result.value.confirmedPoints).toBe(decision === "confirm" ? pts : null);
          if (!result.ok) return;
          const again = review(result.value, task("finished", pts + 1), admin, "confirm", now);
          expect(again).toEqual({ ok: false, error: "not_in_review" });
        },
      ),
    );
    const inReview: Enrollment = { ...base, state: "in_review" };
    expect(review(inReview, task("in_progress", 3), admin, "confirm", now)).toEqual({
      ok: false,
      error: "not_in_review",
    });
    expect(review(inReview, task("finished", 3), admin, "confirm", now)).toMatchObject({
      ok: true,
      value: { state: "confirmed", confirmedPoints: 3, reviewedBy: admin.id },
    });
    expect(review(inReview, task("finished", 3), admin, "reject", now)).toMatchObject({
      ok: true,
      value: { state: "rejected", confirmedPoints: null },
    });
    expect(review(inReview, task("finished", 3), { ...admin, archivedAt: now }, "confirm", now)).toEqual({
      ok: false,
      error: "not_admin",
    });
  });
});

describe("totals", () => {
  test("INV-P3 performance points are the confirmed points in the period, never in_review or enrolled", () => {
    fc.assert(
      fc.property(fc.array(enrollmentArb, { maxLength: 20 }), (enrollments) => {
        const expected = enrollments
          .filter((e) => isConfirmedIn(e, period))
          .reduce((sum, e) => sum + (e.confirmedPoints ?? 0), 0);
        expect(performancePoints(enrollments, period)).toBe(expected);
        const pending = enrollments.map((e) =>
          e.state === "confirmed" ? { ...e, state: "in_review" as const } : e,
        );
        expect(performancePoints(pending, period)).toBe(0);
      }),
    );
    const odd: Enrollment = { ...base, state: "confirmed", reviewedAt: now };
    expect(performancePoints([odd], period)).toBe(0);
  });

  test("INV-P4 ranks use competition ranking over non-archived volunteers, and rank 1 exists", () => {
    fc.assert(
      fc.property(volunteersArb, fc.array(enrollmentArb, { maxLength: 20 }), (volunteers, enrollments) => {
        const points = pointsByUser(volunteers, enrollments, period);
        const result = ranks([...volunteers, admin], points);
        const active = volunteers.filter((v) => v.archivedAt === null);
        expect(result.size).toBe(active.length);
        if (active.length > 0) expect([...result.values()]).toContain(1);
        for (const v of active) {
          const better = active.filter((o) => (points.get(o.id) ?? 0) > (points.get(v.id) ?? 0)).length;
          expect(result.get(v.id)).toBe(better + 1);
        }
      }),
    );
    expect(ranks([volunteer(1, "media_design", false)], new Map()).get(userId("u1"))).toBe(1);
  });

  test("INV-P5 per-division points add up to the total for the same period", () => {
    fc.assert(
      fc.property(volunteersArb, fc.array(enrollmentArb, { maxLength: 20 }), (volunteers, enrollments) => {
        const points = pointsByUser(volunteers, enrollments, period);
        const total = [...points.values()].reduce((a, b) => a + b, 0);
        const byDivision = divisions.map((d) =>
          pointsByUser(
            volunteers.filter((v) => v.division === d),
            enrollments,
            period,
          ),
        );
        expect(byDivision.flatMap((m) => [...m.values()]).reduce((a, b) => a + b, 0)).toBe(total);
      }),
    );
  });
});
