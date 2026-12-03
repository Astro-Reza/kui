import type { Division, Position } from "@kui/core/people";
import type { GoalStatus, ProjectStatus, ProjectType } from "@kui/core/projects";

export interface ProjectVolunteer {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly division: Division;
  readonly position: Position;
  readonly confirmed: number;
  readonly tasks: number;
  readonly goal: GoalStatus | null;
}

export interface ProjectControlView {
  readonly id: string;
  readonly title: string;
  readonly type: ProjectType;
  readonly status: ProjectStatus;
  readonly pointsTarget: number;
  readonly startsOn: string;
  readonly endsOn: string;
  readonly allowedStatuses: readonly ProjectStatus[];
  readonly volunteers: readonly ProjectVolunteer[];
}

const statusLabel: Readonly<Record<ProjectStatus, string>> = {
  planned: "Planned",
  in_progress: "In-Progress",
  on_hold: "On Hold",
  cancelled: "Cancelled",
  finished: "Finished",
};

export const typeLabel: Readonly<Record<ProjectType, string>> = {
  camp: "Camp",
  event: "Event",
  conference: "Conference",
  other: "Other",
};

export const goalLabel: Readonly<Record<GoalStatus, string>> = {
  achieved: "Achieved",
  on_track: "On track",
  enroll_more: "Enroll in more",
  not_achieved: "Not achieved",
};

export type StatusChoice = ProjectStatus | "reactivate";

export const choiceLabel = (current: ProjectStatus, choice: StatusChoice): string => {
  if (choice === "reactivate") return "Planned · Reactivate";
  if (current === "on_hold" && choice !== "on_hold" && choice !== "cancelled")
    return `${statusLabel[choice]} · Resume`;
  return statusLabel[choice];
};

type StatusFacts = Pick<ProjectControlView, "status" | "allowedStatuses">;

export const statusChoices = (project: StatusFacts): readonly StatusChoice[] =>
  project.status === "cancelled"
    ? ["cancelled", "reactivate"]
    : [project.status, ...project.allowedStatuses.filter((status) => status !== project.status)];

export interface ProjectDraft {
  readonly status: StatusChoice;
  readonly pointsTarget: string;
}

export const draftOf = (view: ProjectControlView): ProjectDraft => ({
  status: view.status,
  pointsTarget: String(view.pointsTarget),
});

export type SaveStep =
  | { readonly kind: "target"; readonly pointsTarget: number }
  | { readonly kind: "status"; readonly to: ProjectStatus }
  | { readonly kind: "reactivate" };

export type SavePlan =
  | { readonly ok: true; readonly steps: readonly SaveStep[] }
  | { readonly ok: false; readonly errors: { readonly pointsTarget?: string; readonly status?: string } };

const wholeNumber = /^\d+$/;

const parseTarget = (raw: string): number | null => {
  const trimmed = raw.trim();
  if (!wholeNumber.test(trimmed)) return null;
  const value = Number(trimmed);
  return Number.isSafeInteger(value) ? value : null;
};

export const targetEditable = (project: Pick<ProjectControlView, "status">): boolean =>
  project.status !== "cancelled";

export const planSave = (view: ProjectControlView, draft: ProjectDraft): SavePlan => {
  const steps: SaveStep[] = [];
  if (targetEditable(view)) {
    const pointsTarget = parseTarget(draft.pointsTarget);
    if (pointsTarget === null)
      return { ok: false, errors: { pointsTarget: "Enter a whole number, 0 or more." } };
    if (pointsTarget !== view.pointsTarget) steps.push({ kind: "target", pointsTarget });
  }
  if (!statusChoices(view).includes(draft.status))
    return { ok: false, errors: { status: "Pick one of the listed statuses." } };
  if (draft.status === "reactivate") steps.push({ kind: "reactivate" });
  else if (draft.status !== view.status) steps.push({ kind: "status", to: draft.status });
  return { ok: true, steps };
};

export type DivisionFilter = "all" | Division;

export const divisionFilters: readonly DivisionFilter[] = ["all", "media_design", "administration"];

export const divisionName: Readonly<Record<Division, string>> = {
  media_design: "Media & Design",
  administration: "Administration",
};

export interface RosterFilters {
  readonly search: string;
  readonly division: DivisionFilter;
}

export const noFilters: RosterFilters = { search: "", division: "all" };

export const isFiltered = (filters: RosterFilters): boolean =>
  filters.search.trim() !== "" || filters.division !== "all";

export const filterRoster = (
  volunteers: readonly ProjectVolunteer[],
  filters: RosterFilters,
): readonly ProjectVolunteer[] => {
  const query = filters.search.trim().toLowerCase();
  return volunteers.filter(
    (volunteer) =>
      (query === "" ||
        volunteer.name.toLowerCase().includes(query) ||
        volunteer.email.toLowerCase().includes(query)) &&
      (filters.division === "all" || volunteer.division === filters.division),
  );
};

export const divisionCounts = (
  volunteers: readonly ProjectVolunteer[],
): Readonly<Record<DivisionFilter, number>> => ({
  all: volunteers.length,
  media_design: volunteers.filter((volunteer) => volunteer.division === "media_design").length,
  administration: volunteers.filter((volunteer) => volunteer.division === "administration").length,
});

export const targetShare = (points: number, target: number): number =>
  target === 0 ? 1 : Math.min(1, points / target);

export const actionMessage = (error: string): string => {
  const messages: Readonly<Record<string, string>> = {
    illegal_transition: "That status change is not allowed right now.",
    invalid_target: "Points target must be a whole number, 0 or more.",
    cancelled: "Cancelled projects cannot be edited.",
    not_cancelled: "Only a cancelled project can be reactivated.",
    expired: "The reactivation window has passed.",
    not_found: "That project was not found.",
    unauthorized: "You do not have permission to do that.",
    invalid_input: "Check the values and try again.",
    unavailable: "The server is unavailable. Try again.",
  };
  return messages[error] ?? "Something went wrong. Try again.";
};
