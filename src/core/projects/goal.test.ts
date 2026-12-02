import fc from "fast-check";
import { describe, expect, test } from "vitest";
import type { Enrollment } from "../enrollment/enrollment";
import { enrollmentId, projectId, taskId, userId, type Instant, type LocalDate } from "../shared";
import type { Task } from "../tasks/task";
import { goalPoints, goalStatus } from "./goal";
import { projectStatuses, type Project } from "./project";

const now = "2027-12-08T01:00:00.000Z" as Instant;
const project = (status: Project["status"], pointsTarget: number): Project =>
  ({
    id: projectId("p1"),
    title: "Camp",
    type: "camp",
    startsOn: "2027-12-01" as LocalDate,
    endsOn: "2027-12-20" as LocalDate,
    pointsTarget,
    createdAt: now,
    updatedAt: now,
    status,
    heldFrom: status === "on_hold" ? "planned" : null,
  }) as Project;

const points = fc.nat({ max: 200 });

describe("goal status", () => {
  test("INV-G1 a non-cancelled project has exactly one goal status decided by the PRD rule; a cancelled one has none", () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...projectStatuses),
        points,
        points,
        points,
        points,
        (status, target, c, r, e) => {
          const result = goalStatus({
            project: project(status, target),
            confirmed: c,
            inReview: r,
            enrolled: e,
          });
          if (status === "cancelled") {
            expect(result).toBeNull();
            return;
          }
          const matches = [
            c >= target,
            status === "finished" && c < target,
            !(status === "finished") && c < target && c + r + e >= target,
            !(status === "finished") && c + r + e < target,
          ];
          expect(matches.filter(Boolean)).toHaveLength(1);
          expect(result).toBe(["achieved", "not_achieved", "on_track", "enroll_more"][matches.indexOf(true)]);
        },
      ),
    );
  });
});

const task = (id: string, pts: number, cancelled: boolean, project = "p1"): Task => ({
  id: taskId(id),
  projectId: projectId(project),
  title: id,
  category: "general",
  dueOn: "2027-12-10" as LocalDate,
  points: pts,
  spots: 5,
  position: 0,
  createdAt: now,
  updatedAt: now,
  status: "backlog",
  completedOn: null,
  ...(cancelled
    ? { backlogReason: "cancelled" as const, cancelledAt: "2027-12-08" as LocalDate }
    : { backlogReason: "none" as const, cancelledAt: null }),
});

const enrollment = (
  task: string,
  user: string,
  state: Enrollment["state"],
  confirmed: number | null,
): Enrollment => ({
  id: enrollmentId(`${task}-${user}`),
  taskId: taskId(task),
  userId: userId(user),
  state,
  enrolledAt: now,
  withdrawnAt: null,
  reviewedAt: null,
  reviewedBy: null,
  confirmedPoints: confirmed,
});

describe("goal points", () => {
  test("INV-G2 enrollments on a cancelled task never count toward enrolled or in-review points", () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            pts: fc.nat({ max: 20 }),
            cancelled: fc.boolean(),
            state: fc.constantFrom(
              "enrolled" as const,
              "in_review" as const,
              "confirmed" as const,
              "withdrawn" as const,
              "rejected" as const,
            ),
          }),
          { maxLength: 15 },
        ),
        (rows) => {
          const tasks = rows.map((row, i) => task(`t${String(i)}`, row.pts, row.cancelled));
          const enrollments = rows.map((row, i) =>
            enrollment(`t${String(i)}`, "u1", row.state, row.state === "confirmed" ? row.pts : null),
          );
          const result = goalPoints({ projectId: projectId("p1"), userId: userId("u1"), tasks, enrollments });
          const live = rows.filter((row) => !row.cancelled);
          const sum = (state: string): number =>
            live.filter((row) => row.state === state).reduce((s, row) => s + row.pts, 0);
          expect(result).toEqual({
            confirmed: sum("confirmed"),
            inReview: sum("in_review"),
            enrolled: sum("enrolled"),
          });
        },
      ),
    );
  });

  test("ignores other users and other projects", () => {
    const tasks = [task("a", 5, false), task("b", 7, false, "p2")];
    const enrollments = [
      enrollment("a", "u2", "enrolled", null),
      enrollment("b", "u1", "enrolled", null),
      {
        ...enrollment("a", "u1", "confirmed", null),
      },
    ];
    expect(goalPoints({ projectId: projectId("p1"), userId: userId("u1"), tasks, enrollments })).toEqual({
      confirmed: 0,
      inReview: 0,
      enrolled: 0,
    });
  });
});
