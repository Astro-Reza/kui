import type { Enrollment } from "../enrollment/enrollment";
import type { User } from "../people/user";
import { err, ok, type Instant, type Result } from "../shared";
import type { Task } from "../tasks/task";

export const startReview = (task: Task, enrollments: readonly Enrollment[]): Enrollment[] =>
  task.status === "finished"
    ? enrollments.map((e) =>
        e.taskId === task.id && e.state === "enrolled" ? { ...e, state: "in_review" } : e,
      )
    : [...enrollments];

export type ReviewDecision = "confirm" | "reject";

export const review = (
  enrollment: Enrollment,
  task: Task,
  actor: User,
  decision: ReviewDecision,
  now: Instant,
): Result<Enrollment, "not_admin" | "not_in_review"> => {
  if (actor.role !== "admin" || actor.archivedAt !== null) return err("not_admin");
  if (enrollment.state !== "in_review" || task.status !== "finished") return err("not_in_review");
  return ok({
    ...enrollment,
    state: decision === "confirm" ? "confirmed" : "rejected",
    reviewedAt: now,
    reviewedBy: actor.id,
    confirmedPoints: decision === "confirm" ? task.points : null,
  });
};
