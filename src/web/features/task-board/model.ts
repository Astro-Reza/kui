import type { TaskRow } from "@kui/core/admin";
import type { Result } from "@kui/core/shared";
import type { TaskCategory, TaskStatus } from "@kui/core/tasks";

export type BoardCard = Pick<TaskRow, "id" | "title" | "dueOn" | "category">;

type BoardRead = Promise<Result<readonly BoardCard[], string>>;

export interface BoardQueries {
  readonly column: (status: TaskStatus) => BoardRead;
}

export const columnOrder: readonly TaskStatus[] = ["backlog", "preparation", "in_progress", "finished"];

export const statusLabel: Readonly<Record<TaskStatus, string>> = {
  backlog: "Backlog",
  preparation: "Preparation",
  in_progress: "In-Progress",
  finished: "Finished",
};

export const emptyColumnBody: Readonly<Record<TaskStatus, string>> = {
  backlog: "New tasks start in Backlog.",
  preparation: "Tasks move here from Backlog.",
  in_progress: "Tasks move here from Preparation.",
  finished: "Tasks move here from In-Progress.",
};

export const categoryLabel: Readonly<Record<TaskCategory, string>> = {
  general: "General",
  media_design: "Media & Design",
  administration: "Administration",
};

const dueDate = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export const formatDueOn = (isoDate: string): string => dueDate.format(new Date(`${isoDate}T00:00:00Z`));

export const normalizeSearch = (raw: string | readonly string[] | undefined): string =>
  (typeof raw === "string" ? raw : (raw?.[0] ?? "")).trim();

export const matchesSearch = (title: string, search: string): boolean =>
  title.toLocaleLowerCase("en").includes(search.toLocaleLowerCase("en"));
