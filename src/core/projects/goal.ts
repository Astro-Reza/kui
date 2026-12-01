import type { Enrollment } from "../enrollment/enrollment";
import type { ProjectId, UserId } from "../shared";
import { isCancelled, type Task } from "../tasks/task";
import type { Project } from "./project";

export const goalStatuses = ["achieved", "on_track", "enroll_more", "not_achieved"] as const;
export type GoalStatus = (typeof goalStatuses)[number];

export interface GoalPoints {
  readonly confirmed: number;
  readonly inReview: number;
  readonly enrolled: number;
}

export const goalStatus = (input: { readonly project: Project } & GoalPoints): GoalStatus | null => {
  const { project, confirmed, inReview, enrolled } = input;
  if (project.status === "cancelled") return null;
  if (confirmed >= project.pointsTarget) return "achieved";
  if (project.status === "finished") return "not_achieved";
  return confirmed + inReview + enrolled >= project.pointsTarget ? "on_track" : "enroll_more";
};

export const goalPoints = (input: {
  readonly projectId: ProjectId;
  readonly userId: UserId;
  readonly tasks: readonly Task[];
  readonly enrollments: readonly Enrollment[];
}): GoalPoints => {
  const tasks = new Map(
    input.tasks.filter((t) => t.projectId === input.projectId && !isCancelled(t)).map((t) => [t.id, t]),
  );
  return input.enrollments.reduce<GoalPoints>(
    (sum, e) => {
      const task = tasks.get(e.taskId);
      if (task === undefined || e.userId !== input.userId) return sum;
      if (e.state === "confirmed") return { ...sum, confirmed: sum.confirmed + (e.confirmedPoints ?? 0) };
      if (e.state === "in_review") return { ...sum, inReview: sum.inReview + task.points };
      if (e.state === "enrolled") return { ...sum, enrolled: sum.enrolled + task.points };
      return sum;
    },
    { confirmed: 0, inReview: 0, enrolled: 0 },
  );
};
