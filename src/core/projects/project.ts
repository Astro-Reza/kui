import { err, ok, type Instant, type LocalDate, type ProjectId, type Result } from "../shared";

export const projectTypes = ["camp", "event", "conference", "other"] as const;
export type ProjectType = (typeof projectTypes)[number];

export const projectStatuses = ["planned", "in_progress", "on_hold", "cancelled", "finished"] as const;
export type ProjectStatus = (typeof projectStatuses)[number];

type Holdable = "planned" | "in_progress";

export type ProjectState =
  | { readonly status: "planned" | "in_progress" | "finished" | "cancelled"; readonly heldFrom: null }
  | { readonly status: "on_hold"; readonly heldFrom: Holdable };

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

const nextState = (state: ProjectState, to: ProjectStatus): ProjectState | null => {
  if (state.status === "finished" || state.status === "cancelled") return null;
  if (to === "cancelled") return { status: "cancelled", heldFrom: null };
  if (state.status === "on_hold") return to === state.heldFrom ? { status: to, heldFrom: null } : null;
  if (to === "on_hold") return { status: "on_hold", heldFrom: state.status };
  if (state.status === "planned" && to === "in_progress") return { status: to, heldFrom: null };
  if (state.status === "in_progress" && to === "finished") return { status: to, heldFrom: null };
  return null;
};

export const setProjectStatus = (
  project: Project,
  to: ProjectStatus,
  now: Instant,
): Result<Project, "illegal_transition"> => {
  const state = nextState(project, to);
  return state === null ? err("illegal_transition") : ok({ ...project, ...state, updatedAt: now });
};

export const allowedProjectStatuses = (project: Project): ProjectStatus[] =>
  projectStatuses.filter((to) => nextState(project, to) !== null);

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
    createdAt: now,
    updatedAt: now,
  });
};
