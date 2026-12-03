import {
  err,
  ok,
  retentionElapsed,
  type Instant,
  type LocalDate,
  type ProjectId,
  type Result,
} from "../shared";

export const projectTypes = ["camp", "event", "conference", "other"] as const;
export type ProjectType = (typeof projectTypes)[number];

export const projectStatuses = ["planned", "in_progress", "on_hold", "cancelled", "finished"] as const;
export type ProjectStatus = (typeof projectStatuses)[number];

type Holdable = "planned" | "in_progress";

export type ProjectState =
  | {
      readonly status: "planned" | "in_progress" | "finished";
      readonly heldFrom: null;
      readonly cancelledAt: null;
    }
  | { readonly status: "cancelled"; readonly heldFrom: null; readonly cancelledAt: LocalDate }
  | { readonly status: "on_hold"; readonly heldFrom: Holdable; readonly cancelledAt: null };

export type Project = {
  readonly id: ProjectId;
  readonly title: string;
  readonly type: ProjectType;
  readonly startsOn: LocalDate;
  readonly endsOn: LocalDate;
  readonly pointsTarget: number;
  readonly createdAt: Instant;
  readonly updatedAt: Instant;
} & ProjectState;

const nextState = (state: ProjectState, to: ProjectStatus, today: LocalDate): ProjectState | null => {
  if (state.status === "finished" || state.status === "cancelled") return null;
  if (to === "cancelled") return { status: "cancelled", heldFrom: null, cancelledAt: today };
  if (state.status === "on_hold")
    return to === state.heldFrom ? { status: to, heldFrom: null, cancelledAt: null } : null;
  if (to === "on_hold") return { status: "on_hold", heldFrom: state.status, cancelledAt: null };
  if (state.status === "planned" && to === "in_progress")
    return { status: to, heldFrom: null, cancelledAt: null };
  if (state.status === "in_progress" && to === "finished")
    return { status: to, heldFrom: null, cancelledAt: null };
  return null;
};

export const setProjectStatus = (
  project: Project,
  to: ProjectStatus,
  today: LocalDate,
  now: Instant,
): Result<Project, "illegal_transition"> => {
  const state = nextState(project, to, today);
  return state === null ? err("illegal_transition") : ok({ ...project, ...state, updatedAt: now });
};

export const isProjectPurgeable = (project: Project, today: LocalDate): boolean =>
  retentionElapsed(project.cancelledAt, today);

export const reactivateProject = (
  project: Project,
  today: LocalDate,
  now: Instant,
): Result<Project, "not_cancelled" | "expired"> => {
  if (project.status !== "cancelled") return err("not_cancelled");
  if (isProjectPurgeable(project, today)) return err("expired");
  return ok({ ...project, status: "planned", heldFrom: null, cancelledAt: null, updatedAt: now });
};

export const allowedProjectStatuses = (project: Project): ProjectStatus[] =>
  projectStatuses.filter((to) => nextState(project, to, project.startsOn) !== null);

export const takesEnrollments = (project: Project): boolean =>
  project.status === "planned" || project.status === "in_progress";

export interface ProjectInput {
  readonly title: string;
  readonly type: ProjectType;
  readonly startsOn: LocalDate;
  readonly endsOn: LocalDate;
  readonly pointsTarget: number;
}

export type ProjectInputError = "invalid_title" | "invalid_type" | "invalid_dates" | "invalid_target";

const inputProblem = (input: ProjectInput): ProjectInputError | null => {
  if (input.title.trim() === "") return "invalid_title";
  if (!projectTypes.includes(input.type)) return "invalid_type";
  if (input.endsOn < input.startsOn) return "invalid_dates";
  if (!Number.isSafeInteger(input.pointsTarget) || input.pointsTarget < 0) return "invalid_target";
  return null;
};

export const createProject = (
  id: ProjectId,
  input: ProjectInput,
  now: Instant,
): Result<Project, ProjectInputError> => {
  const problem = inputProblem(input);
  if (problem !== null) return err(problem);
  return ok({
    id,
    title: input.title.trim(),
    type: input.type,
    startsOn: input.startsOn,
    endsOn: input.endsOn,
    pointsTarget: input.pointsTarget,
    status: "planned",
    heldFrom: null,
    cancelledAt: null,
    createdAt: now,
    updatedAt: now,
  });
};

export const setPointsTarget = (
  project: Project,
  pointsTarget: number,
  now: Instant,
): Result<Project, "invalid_target" | "cancelled"> => {
  if (project.status === "cancelled") return err("cancelled");
  if (!Number.isSafeInteger(pointsTarget) || pointsTarget < 0) return err("invalid_target");
  return ok({ ...project, pointsTarget, updatedAt: now });
};
