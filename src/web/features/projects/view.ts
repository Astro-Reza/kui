import type { ProjectStats, ProjectStatus, ProjectSummary, ProjectType } from "./model";

const typeLabels: Readonly<Record<ProjectType, string>> = {
  camp: "Camp",
  event: "Event",
  conference: "Conference",
  other: "Other",
};

export const typeLabel = (type: ProjectType): string => typeLabels[type];

const dayFormat = new Intl.DateTimeFormat("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const longDate = (localDate: string): string => {
  const parts = dayFormat.formatToParts(new Date(`${localDate}T00:00:00Z`));
  const part = (kind: Intl.DateTimeFormatPartTypes): string =>
    parts.find((entry) => entry.type === kind)?.value ?? "";
  return `${part("weekday")}, ${part("day")} ${part("month")} ${part("year")}`;
};

export const dateRange = (startsOn: string, endsOn: string): string =>
  startsOn === endsOn ? longDate(startsOn) : `${longDate(startsOn)} - ${longDate(endsOn)}`;

const minute = 60_000;
const hour = 60 * minute;
const day = 24 * hour;

export const editedAgo = (updatedAt: string, now: string): string => {
  const elapsed = Math.max(0, Date.parse(now) - Date.parse(updatedAt));
  if (elapsed < minute) return "Edited just now";
  if (elapsed < hour) return `Edited ${String(Math.floor(elapsed / minute))}m ago`;
  if (elapsed < day) return `Edited ${String(Math.floor(elapsed / hour))}h ago`;
  return `Edited ${String(Math.floor(elapsed / day))}d ago`;
};

export const contributorsLabel = (count: number): string =>
  count === 1 ? "1 Contributor" : `${String(count)} Contributors`;

export const countByStatus = (statuses: readonly ProjectStatus[]): ProjectStats => {
  const count = (status: ProjectStatus) => statuses.filter((entry) => entry === status).length;
  return {
    total: statuses.length,
    planned: count("planned"),
    in_progress: count("in_progress"),
    on_hold: count("on_hold"),
    cancelled: count("cancelled"),
    finished: count("finished"),
  };
};

export const statCards = (
  stats: ProjectStats,
): readonly { readonly label: string; readonly value: number }[] => [
  { label: "Projects", value: stats.total },
  { label: "Finished", value: stats.finished },
  { label: "In-Progress", value: stats.in_progress },
  { label: "On Hold", value: stats.on_hold },
  { label: "Cancelled", value: stats.cancelled },
];

export const normalizeSearch = (raw: string | readonly string[] | undefined): string => {
  const value = typeof raw === "string" ? raw : (raw?.[0] ?? "");
  return value.trim();
};

export const matchSearch = (
  projects: readonly ProjectSummary[],
  search: string,
): readonly ProjectSummary[] => {
  const needle = search.toLocaleLowerCase("en");
  if (needle === "") return projects;
  return projects.filter((project) => project.title.toLocaleLowerCase("en").includes(needle));
};
