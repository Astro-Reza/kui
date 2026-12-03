import { volunteerTable } from "@kui/core/admin";
import { taskId } from "@kui/core/shared";
import { adminRead } from "../../server/queries/read";
import type { TaskControlView, TaskVolunteer } from "./model";

export type TaskControlLoad =
  { readonly kind: "missing" } | { readonly kind: "ready"; readonly view: TaskControlView };

const everyone = { query: "", division: "all", positions: [] } as const;

export const loadTaskControl = (id: string) =>
  adminRead(async ({ data, snapshot, today }): Promise<TaskControlLoad> => {
    const task = await data.tasks.byId(taskId(id));
    if (task === null) return { kind: "missing" };
    const now = data.clock.now();
    const [project, enrollments, users] = await Promise.all([
      data.projects.byId(task.projectId),
      data.enrollments.byTask(task.id),
      data.users.all(),
    ]);
    const table = volunteerTable(snapshot, everyone, today, now);
    const rows = new Map(table.rows.map((row) => [row.id, row]));
    const people = new Map(users.map((user) => [user.id, user]));
    const volunteers = enrollments.flatMap((enrollment): TaskVolunteer[] => {
      const row = rows.get(enrollment.userId);
      const user = people.get(enrollment.userId);
      if (user?.role !== "volunteer") return [];
      return [
        {
          id: enrollment.id,
          userId: enrollment.userId,
          name: user.name,
          email: user.email,
          division: row?.division ?? user.division,
          position: row?.position ?? user.position,
          points: row?.points ?? 0,
          activeTasks: row?.activeTasks ?? 0,
          lastActiveAt: row?.lastActiveAt ?? null,
          state: enrollment.state,
        },
      ];
    });
    return {
      kind: "ready",
      view: {
        id: task.id,
        title: task.title,
        projectTitle: project?.title ?? "Unknown project",
        category: task.category,
        dueOn: task.dueOn,
        status: task.status,
        backlogReason: task.backlogReason,
        points: task.points,
        cancelledAt: task.cancelledAt,
        volunteers,
        topPoints: table.topPoints,
        now,
        today,
      },
    };
  });
