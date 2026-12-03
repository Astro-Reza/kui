import type { EnrollmentState } from "@kui/core/enrollment";
import type { Division, Position } from "@kui/core/people";
import type { BacklogReason, TaskCategory, TaskStatus } from "@kui/core/tasks";

export interface TaskVolunteer {
  readonly id: string;
  readonly userId: string;
  readonly name: string;
  readonly email: string;
  readonly division: Division;
  readonly position: Position;
  readonly points: number;
  readonly activeTasks: number;
  readonly lastActiveAt: string | null;
  readonly state: EnrollmentState;
}

export interface TaskControlView {
  readonly id: string;
  readonly title: string;
  readonly projectTitle: string;
  readonly category: TaskCategory;
  readonly dueOn: string;
  readonly status: TaskStatus;
  readonly backlogReason: BacklogReason;
  readonly points: number;
  readonly cancelledAt: string | null;
  readonly volunteers: readonly TaskVolunteer[];
  readonly topPoints: number;
  readonly now: string;
  readonly today: string;
}

export const categoryLabel: Readonly<Record<TaskCategory, string>> = {
  general: "General",
  media_design: "Media & Design",
  administration: "Administration",
};

export type StatusChoice =
  "backlog" | "on_hold" | "cancelled" | "reactivate" | "preparation" | "in_progress" | "finished";

export const choiceLabel: Readonly<Record<StatusChoice, string>> = {
  backlog: "Backlog",
  on_hold: "Backlog · On hold",
  cancelled: "Backlog · Cancelled",
  reactivate: "Backlog · Reactivate",
  preparation: "Preparation",
  in_progress: "In-Progress",
  finished: "Finished",
};

type StatusFacts = Pick<TaskControlView, "status" | "backlogReason">;

const currentChoice = ({ status, backlogReason }: StatusFacts): StatusChoice => {
  if (status !== "backlog") return status;
  return backlogReason === "none" ? "backlog" : backlogReason;
};

export const statusChoices = (task: StatusFacts): readonly StatusChoice[] => {
  switch (currentChoice(task)) {
    case "backlog":
      return ["backlog", "on_hold", "cancelled", "preparation"];
    case "on_hold":
      return ["on_hold", "backlog", "cancelled"];
    case "cancelled":
    case "reactivate":
      return ["cancelled", "reactivate"];
    case "preparation":
      return ["preparation", "in_progress"];
    case "in_progress":
      return ["in_progress", "finished"];
    case "finished":
      return ["finished"];
  }
};

export const pointsEditable = (task: StatusFacts): boolean =>
  task.status !== "finished" && !(task.status === "backlog" && task.backlogReason === "cancelled");

export interface TaskDraft {
  readonly status: StatusChoice;
  readonly points: string;
}

export const draftOf = (view: TaskControlView): TaskDraft => ({
  status: currentChoice(view),
  points: String(view.points),
});

export type SaveStep =
  | { readonly kind: "points"; readonly points: number }
  | { readonly kind: "advance" }
  | { readonly kind: "reason"; readonly reason: BacklogReason }
  | { readonly kind: "reactivate" };

export type SavePlan =
  | { readonly ok: true; readonly steps: readonly SaveStep[] }
  | { readonly ok: false; readonly errors: { readonly points?: string; readonly status?: string } };

const wholeNumber = /^\d+$/;

const parsePoints = (raw: string): number | null => {
  const trimmed = raw.trim();
  if (!wholeNumber.test(trimmed)) return null;
  const value = Number(trimmed);
  return Number.isSafeInteger(value) ? value : null;
};

const statusStep = (from: StatusChoice, to: StatusChoice): SaveStep | null => {
  if (from === to) return null;
  switch (to) {
    case "reactivate":
      return { kind: "reactivate" };
    case "on_hold":
    case "cancelled":
      return { kind: "reason", reason: to };
    case "backlog":
      return { kind: "reason", reason: "none" };
    case "preparation":
    case "in_progress":
    case "finished":
      return { kind: "advance" };
  }
};

export const planSave = (view: TaskControlView, draft: TaskDraft): SavePlan => {
  const steps: SaveStep[] = [];
  if (pointsEditable(view)) {
    const points = parsePoints(draft.points);
    if (points === null) return { ok: false, errors: { points: "Enter a whole number, 0 or more." } };
    if (points !== view.points) steps.push({ kind: "points", points });
  }
  if (!statusChoices(view).includes(draft.status)) {
    return { ok: false, errors: { status: "Pick one of the listed statuses." } };
  }
  const step = statusStep(currentChoice(view), draft.status);
  if (step !== null) steps.push(step);
  return { ok: true, steps };
};

export type Role = "team_lead" | "secretary" | "hospitality_head" | "division_head" | "member" | "staff";

export const roles: readonly Role[] = [
  "team_lead",
  "secretary",
  "hospitality_head",
  "division_head",
  "member",
  "staff",
];

export const roleName: Readonly<Record<Role, string>> = {
  team_lead: "Team lead",
  secretary: "Secretary",
  hospitality_head: "Hospitality head",
  division_head: "Division head",
  member: "Member",
  staff: "Staff",
};

export const roleOf = (position: Position): Role => {
  switch (position) {
    case "ketua_tim":
      return "team_lead";
    case "sekretaris":
      return "secretary";
    case "ketua_hospitality":
      return "hospitality_head";
    case "ketua_media_design":
    case "ketua_administration":
      return "division_head";
    case "member":
      return "member";
    case "staff":
      return "staff";
  }
};

export const divisionName: Readonly<Record<Division, string>> = {
  media_design: "Media & Design",
  administration: "Administration",
};

export type DivisionFilter = "all" | Division;
export type RoleFilter = "all" | Role;

export interface RosterFilters {
  readonly search: string;
  readonly division: DivisionFilter;
  readonly role: RoleFilter;
}

export const noFilters: RosterFilters = { search: "", division: "all", role: "all" };

export const isFiltered = (filters: RosterFilters): boolean =>
  filters.search.trim() !== "" || filters.division !== "all" || filters.role !== "all";

export const rosterOf = (volunteers: readonly TaskVolunteer[]): readonly TaskVolunteer[] =>
  volunteers
    .filter((volunteer) => volunteer.state !== "withdrawn")
    .toSorted((a, b) => b.points - a.points || a.name.localeCompare(b.name));

export const filterRoster = (
  volunteers: readonly TaskVolunteer[],
  filters: RosterFilters,
): readonly TaskVolunteer[] => {
  const query = filters.search.trim().toLowerCase();
  return volunteers.filter(
    (volunteer) =>
      (query === "" ||
        volunteer.name.toLowerCase().includes(query) ||
        volunteer.email.toLowerCase().includes(query)) &&
      (filters.division === "all" || volunteer.division === filters.division) &&
      (filters.role === "all" || roleOf(volunteer.position) === filters.role),
  );
};

export const divisionCounts = (
  volunteers: readonly TaskVolunteer[],
): Readonly<Record<DivisionFilter, number>> => ({
  all: volunteers.length,
  media_design: volunteers.filter((volunteer) => volunteer.division === "media_design").length,
  administration: volunteers.filter((volunteer) => volunteer.division === "administration").length,
});

export const reviewable = (volunteers: readonly TaskVolunteer[], selected: ReadonlySet<string>) =>
  volunteers.filter((volunteer) => selected.has(volunteer.id) && volunteer.state === "in_review");

export const enrollmentLabel: Readonly<Record<EnrollmentState, string>> = {
  enrolled: "Enrolled",
  withdrawn: "Withdrawn",
  in_review: "In review",
  confirmed: "Confirmed",
  rejected: "Rejected",
};

export const pointsShare = (points: number, top: number): number => (top === 0 ? 0 : points / top);

const minute = 60_000;
const hour = 60 * minute;
const day = 24 * hour;

export const lastActiveLabel = (lastActiveAt: string | null, now: string): string => {
  if (lastActiveAt === null) return "Never";
  const elapsed = Math.max(0, Date.parse(now) - Date.parse(lastActiveAt));
  if (elapsed < hour) return `${String(Math.floor(elapsed / minute))} min ago`;
  if (elapsed < day) return `${String(Math.floor(elapsed / hour))} h ago`;
  const days = Math.floor(elapsed / day);
  return days === 1 ? "Yesterday" : `${String(days)} days ago`;
};

export const actionMessage = (error: string): string => {
  const messages: Readonly<Record<string, string>> = {
    on_hold: "Take the task off hold before advancing.",
    cancelled: "Reactivate the task before changing it.",
    already_finished: "This task is already finished.",
    finished: "Points cannot change after the task is finished.",
    invalid_points: "Points must be a whole number, 0 or more.",
    not_backlog: "Backlog reason applies only while the task is in Backlog.",
    not_in_review: "This enrollment is no longer waiting for review.",
    not_found: "That record was not found.",
    not_cancelled: "Only a cancelled task can be reactivated.",
    expired: "The reactivation window has passed.",
    unauthorized: "You do not have permission to do that.",
    invalid_input: "Check the values and try again.",
    unavailable: "The server is unavailable. Try again.",
  };
  return messages[error] ?? "Something went wrong. Try again.";
};
