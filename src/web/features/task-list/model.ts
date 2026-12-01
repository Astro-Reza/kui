import type { ProjectCard, TaskRow, TaskStats } from "@kui/core/admin";
import type { Result } from "@kui/core/shared";
import type { TaskCategory } from "@kui/core/tasks";

export type ListCard = Pick<TaskRow, "id" | "title" | "dueOn" | "category">;

export type ProjectOption = Pick<ProjectCard, "id" | "title">;

type Read<T> = Promise<Result<T, string>>;

export interface TaskListQueries {
  readonly stats: (category: TaskCategory) => Read<TaskStats>;
  readonly recent: (category: TaskCategory) => Read<readonly ListCard[]>;
  readonly list: (category: TaskCategory) => Read<readonly ListCard[]>;
  readonly projects: () => Read<readonly ProjectOption[]>;
}

export const categoryLabel: Readonly<Record<TaskCategory, string>> = {
  general: "General",
  media_design: "Media & Design",
  administration: "Administration",
};

export const statCards = (
  stats: TaskStats,
): readonly { readonly label: string; readonly value: number }[] => [
  { label: "Task", value: stats.total },
  { label: "Finished", value: stats.finished },
  { label: "In-Progress", value: stats.in_progress },
  { label: "On Hold", value: stats.on_hold },
  { label: "Cancelled", value: stats.cancelled },
];

const dueDate = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export const formatDueOn = (isoDate: string): string => dueDate.format(new Date(`${isoDate}T00:00:00Z`));

export const matchesSearch = (title: string, search: string): boolean =>
  title.toLocaleLowerCase("en").includes(search.toLocaleLowerCase("en"));
