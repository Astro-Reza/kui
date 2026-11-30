import type { Route } from "next";

export type PanelLoad<T> =
  | { readonly status: "loading" }
  | { readonly status: "error" }
  | { readonly status: "ready"; readonly data: T };

export interface PanelSource<T> {
  readonly initial: PanelLoad<T>;
  readonly reload: () => Promise<PanelLoad<T>>;
}

export type VolunteerDivision = "media_design" | "administration";

export type TaskCategory = "general" | "media_design" | "administration";

export type ProjectType = "camp" | "event" | "conference" | "other";

interface Performer {
  readonly name: string;
  readonly points: number;
}

export interface TopPerformers {
  readonly overall: Performer | null;
  readonly divisions: readonly {
    readonly division: VolunteerDivision;
    readonly performer: Performer | null;
  }[];
}

export interface OngoingProject {
  readonly id: string;
  readonly title: string;
  readonly progress: number;
  readonly startsOn: string;
  readonly endsOn: string;
}

export interface LatestProject {
  readonly id: string;
  readonly href: Route;
  readonly title: string;
  readonly type: ProjectType;
  readonly startsOn: string;
  readonly endsOn: string;
  readonly contributors: number;
  readonly updatedAt: string;
}

export interface UpcomingTask {
  readonly id: string;
  readonly href: Route;
  readonly title: string;
  readonly dueOn: string;
  readonly assignees: readonly string[];
}

export interface AdminHomeSources {
  readonly now: string;
  readonly topPerformers: PanelSource<TopPerformers>;
  readonly ongoingProjects: PanelSource<readonly OngoingProject[]>;
  readonly latestProjects: PanelSource<readonly LatestProject[]>;
  readonly upcomingTasks: Readonly<Record<TaskCategory, PanelSource<readonly UpcomingTask[]>>>;
}

const calendar = (date: string, options: Intl.DateTimeFormatOptions): string =>
  new Intl.DateTimeFormat("en-GB", { ...options, timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));

export const shortDate = (date: string): string => {
  const [year, month, dayOfMonth] = date.split("-").map(Number);
  return `${String(dayOfMonth)}/${String(month)}/${String(year)}`;
};

export const longDate = (date: string): string =>
  calendar(date, { day: "numeric", month: "long", year: "numeric" });

const weekdayDate = (date: string): string => {
  const weekday = calendar(date, { weekday: "long" });
  return `${weekday}, ${longDate(date)}`;
};

export const dateRange = (start: string, end: string): string =>
  `${weekdayDate(start)} - ${weekdayDate(end)}`;

const minute = 60_000;
const hour = 60 * minute;
const day = 24 * hour;

export const editedAgo = (updatedAt: string, now: string): string => {
  const elapsed = Math.max(0, Date.parse(now) - Date.parse(updatedAt));
  if (elapsed < hour) return `Edited ${String(Math.floor(elapsed / minute))}m ago`;
  if (elapsed < day) return `Edited ${String(Math.floor(elapsed / hour))}h ago`;
  return `Edited ${String(Math.floor(elapsed / day))}d ago`;
};

const typeLabels: Readonly<Record<ProjectType, string>> = {
  camp: "Camp",
  event: "Event",
  conference: "Conference",
  other: "Other",
};

export const projectTypeLabel = (type: ProjectType): string => typeLabels[type];

export const contributorsLabel = (count: number): string =>
  `${String(count)} ${count === 1 ? "Contributor" : "Contributors"}`;

export const assigneeLabel = (assignees: readonly string[]): string => {
  const [first, ...rest] = assignees;
  if (first === undefined) return "No one enrolled";
  return rest.length === 0 ? first : `${first} +${String(rest.length)}`;
};

export const soonestFirst = (tasks: readonly UpcomingTask[]): readonly UpcomingTask[] =>
  [...tasks].sort((a, b) => a.dueOn.localeCompare(b.dueOn) || a.title.localeCompare(b.title));

export const newestFirst = (projects: readonly LatestProject[]): readonly LatestProject[] =>
  [...projects].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
