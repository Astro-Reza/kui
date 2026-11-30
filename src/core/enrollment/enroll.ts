import type { User } from "../people/user";
import { takesEnrollments, type Project } from "../projects/project";
import { err, ok, type EnrollmentId, type Instant, type Result } from "../shared";
import { acceptsEnrollment, type Task } from "../tasks/task";
import { activeCount, type Enrollment } from "./enrollment";

export type EnrollError = "not_volunteer" | "wrong_division" | "not_enrollable" | "full" | "already_enrolled";

export const isEnrollable = (task: Task, project: Project, existing: readonly Enrollment[]): boolean => {
  return acceptsEnrollment(task) && takesEnrollments(project) && activeCount(existing, task.id) < task.spots;
};

export const spotsLeft = (task: Task, existing: readonly Enrollment[]): number =>
  Math.max(0, task.spots - activeCount(existing, task.id));

export const enroll = (input: {
  readonly id: EnrollmentId;
  readonly task: Task;
  readonly project: Project;
  readonly existing: readonly Enrollment[];
  readonly actor: User;
  readonly now: Instant;
}): Result<Enrollment, EnrollError> => {
  const { actor, task, project, existing } = input;
  if (actor.role !== "volunteer" || actor.archivedAt !== null) return err("not_volunteer");
  if (task.category !== "general" && task.category !== actor.division) return err("wrong_division");
  if (!acceptsEnrollment(task) || !takesEnrollments(project)) return err("not_enrollable");
  const mine = existing.some((e) => e.taskId === task.id && e.userId === actor.id && e.state !== "withdrawn");
  if (mine) return err("already_enrolled");
  if (activeCount(existing, task.id) >= task.spots) return err("full");
  return ok({
    id: input.id,
    taskId: task.id,
    userId: actor.id,
    state: "enrolled",
    enrolledAt: input.now,
    withdrawnAt: null,
    reviewedAt: null,
    reviewedBy: null,
    confirmedPoints: null,
  });
};

export const withdraw = (input: {
  readonly enrollment: Enrollment;
  readonly task: Task;
  readonly actor: User;
  readonly now: Instant;
}): Result<Enrollment, "not_owner" | "not_enrolled" | "too_late"> => {
  const { enrollment, task } = input;
  if (input.actor.id !== enrollment.userId) return err("not_owner");
  if (enrollment.state !== "enrolled") return err("not_enrolled");
  if (task.status !== "backlog" && task.status !== "preparation") return err("too_late");
  return ok({ ...enrollment, state: "withdrawn", withdrawnAt: input.now });
};
