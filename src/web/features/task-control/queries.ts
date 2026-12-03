import { taskId } from "@kui/core/shared";
import { adminRead } from "../../server/queries/read";
import { nextTaskStatus, type TaskControlView } from "./model";

export type TaskControlLoad =
  { readonly kind: "missing" } | { readonly kind: "ready"; readonly view: TaskControlView };

export const loadTaskControl = (id: string) =>
  adminRead(async ({ data }): Promise<TaskControlLoad> => {
    const task = await data.tasks.byId(taskId(id));
    if (task === null) return { kind: "missing" };
    const [project, enrollments, users] = await Promise.all([
      data.projects.byId(task.projectId),
      data.enrollments.byTask(task.id),
      data.users.all(),
    ]);
    const names = new Map(users.map((user) => [user.id, user.name]));
    return {
      kind: "ready",
      view: {
        id: task.id,
        title: task.title,
        projectTitle: project?.title ?? "Unknown project",
        status: task.status,
        backlogReason: task.backlogReason,
        points: task.points,
        cancelledAt: task.cancelledAt,
        nextStatus: nextTaskStatus(task.status, task.backlogReason),
        enrollments: enrollments.map((enrollment) => ({
          id: enrollment.id,
          name: names.get(enrollment.userId) ?? enrollment.userId,
          state: enrollment.state,
        })),
      },
    };
  });
