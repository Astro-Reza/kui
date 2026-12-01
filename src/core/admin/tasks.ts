import type { LocalDate, UserId } from "../shared";
import type { TaskCategory, TaskStatus } from "../tasks/task";
import { recentFirst, type RecentView } from "../workspace/workspace";
import { taskRow, type TaskRow } from "./rows";
import type { Snapshot } from "./snapshot";

export type TaskBoard = Readonly<Record<TaskStatus, readonly TaskRow[]>>;

export const taskBoard = (snapshot: Snapshot, today: LocalDate): TaskBoard => {
  const column = (status: TaskStatus): TaskRow[] =>
    snapshot.tasks
      .filter((t) => t.status === status)
      .map((t) => taskRow(snapshot, t, today))
      .sort((a, b) => a.position - b.position);
  return {
    backlog: column("backlog"),
    preparation: column("preparation"),
    in_progress: column("in_progress"),
    finished: column("finished"),
  };
};

export type TaskStats = Readonly<Record<TaskStatus | "total" | "on_hold" | "cancelled", number>>;

export const taskStats = (snapshot: Snapshot, category: TaskCategory): TaskStats => {
  const tasks = snapshot.tasks.filter((t) => t.category === category);
  const count = (status: TaskStatus): number => tasks.filter((t) => t.status === status).length;
  return {
    total: tasks.length,
    backlog: count("backlog"),
    on_hold: tasks.filter((t) => t.status === "backlog" && t.backlogReason === "on_hold").length,
    cancelled: tasks.filter((t) => t.status === "backlog" && t.backlogReason === "cancelled").length,
    preparation: count("preparation"),
    in_progress: count("in_progress"),
    finished: count("finished"),
  };
};

export const taskList = (
  snapshot: Snapshot,
  category: TaskCategory,
  query: string,
  today: LocalDate,
): TaskRow[] => {
  const needle = query.trim().toLowerCase();
  return snapshot.tasks
    .filter((t) => t.category === category && t.title.toLowerCase().includes(needle))
    .map((t) => taskRow(snapshot, t, today))
    .sort((a, b) => a.daysLeft - b.daysLeft || a.position - b.position);
};

export const recentTasks = (
  snapshot: Snapshot,
  views: readonly RecentView[],
  viewer: UserId,
  category: TaskCategory,
  today: LocalDate,
): TaskRow[] =>
  recentFirst(views, viewer, "task").flatMap((view) => {
    const task = snapshot.tasks.find((t) => t.id === view.refId && t.category === category);
    return task === undefined ? [] : [taskRow(snapshot, task, today)];
  });
