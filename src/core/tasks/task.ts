import {
  daysBetween,
  err,
  ok,
  type Instant,
  type LocalDate,
  type ProjectId,
  type Result,
  type TaskId,
} from "../shared";

export const taskCategories = ["general", "media_design", "administration"] as const;
export type TaskCategory = (typeof taskCategories)[number];

export const taskStatuses = ["backlog", "preparation", "in_progress", "finished"] as const;
export type TaskStatus = (typeof taskStatuses)[number];

export const backlogReasons = ["none", "on_hold", "cancelled"] as const;
export type BacklogReason = (typeof backlogReasons)[number];

export const cancelledRetentionDays = 30;

export type TaskState =
  | {
      readonly status: "backlog";
      readonly backlogReason: "none" | "on_hold";
      readonly completedOn: null;
      readonly cancelledAt: null;
    }
  | {
      readonly status: "backlog";
      readonly backlogReason: "cancelled";
      readonly completedOn: null;
      readonly cancelledAt: LocalDate;
    }
  | {
      readonly status: "preparation" | "in_progress";
      readonly backlogReason: "none";
      readonly completedOn: null;
      readonly cancelledAt: null;
    }
  | {
      readonly status: "finished";
      readonly backlogReason: "none";
      readonly completedOn: LocalDate;
      readonly cancelledAt: null;
    };

export type Task = {
  readonly id: TaskId;
  readonly projectId: ProjectId;
  readonly title: string;
  readonly category: TaskCategory;
  readonly dueOn: LocalDate;
  readonly points: number;
  readonly spots: number;
  readonly position: number;
  readonly createdAt: Instant;
  readonly updatedAt: Instant;
} & TaskState;

export const acceptsEnrollment = (task: Task): boolean =>
  (task.status === "backlog" && task.backlogReason === "none") || task.status === "preparation";

export const isCancelled = (task: Task): boolean =>
  task.status === "backlog" && task.backlogReason === "cancelled";

const advanced = (task: Task, today: LocalDate): TaskState | "on_hold" | "cancelled" | "already_finished" => {
  switch (task.status) {
    case "backlog":
      return task.backlogReason === "none"
        ? { status: "preparation", backlogReason: "none", completedOn: null, cancelledAt: null }
        : task.backlogReason;
    case "preparation":
      return { status: "in_progress", backlogReason: "none", completedOn: null, cancelledAt: null };
    case "in_progress":
      return { status: "finished", backlogReason: "none", completedOn: today, cancelledAt: null };
    case "finished":
      return "already_finished";
  }
};

export const advanceTask = (
  task: Task,
  today: LocalDate,
  now: Instant,
): Result<Task, "on_hold" | "cancelled" | "already_finished"> => {
  const next = advanced(task, today);
  return typeof next === "string" ? err(next) : ok({ ...task, ...next, updatedAt: now });
};

const backlogState = (reason: BacklogReason, today: LocalDate): Extract<TaskState, { status: "backlog" }> =>
  reason === "cancelled"
    ? { status: "backlog", backlogReason: "cancelled", completedOn: null, cancelledAt: today }
    : { status: "backlog", backlogReason: reason, completedOn: null, cancelledAt: null };

export const setBacklogReason = (
  task: Task,
  reason: BacklogReason,
  today: LocalDate,
  now: Instant,
): Result<Task, "not_backlog" | "cancelled"> => {
  if (task.status !== "backlog") return err("not_backlog");
  if (task.backlogReason === "cancelled") return reason === "cancelled" ? ok(task) : err("cancelled");
  return ok({ ...task, ...backlogState(reason, today), updatedAt: now });
};

export const isPurgeable = (task: Task, today: LocalDate): boolean =>
  task.cancelledAt !== null && daysBetween(task.cancelledAt, today) >= cancelledRetentionDays;

export const reactivateTask = (
  task: Task,
  today: LocalDate,
  now: Instant,
): Result<Task, "not_cancelled" | "expired"> => {
  if (task.status !== "backlog" || task.backlogReason !== "cancelled") return err("not_cancelled");
  if (isPurgeable(task, today)) return err("expired");
  return ok({ ...task, backlogReason: "none", cancelledAt: null, updatedAt: now });
};

const validCount = (value: number): boolean => Number.isSafeInteger(value) && value >= 0;

export const setPoints = (
  task: Task,
  points: number,
  now: Instant,
): Result<Task, "finished" | "invalid_points"> => {
  if (task.status === "finished") return err("finished");
  if (!validCount(points)) return err("invalid_points");
  return ok({ ...task, points, updatedAt: now });
};

export interface TaskInput {
  readonly projectId: ProjectId;
  readonly title: string;
  readonly category: TaskCategory;
  readonly dueOn: LocalDate;
  readonly points: number;
  readonly spots: number;
}

export type TaskInputError = "invalid_title" | "invalid_category" | "invalid_points" | "invalid_spots";

const inputProblem = (input: TaskInput): TaskInputError | null => {
  if (input.title.trim() === "") return "invalid_title";
  if (!taskCategories.includes(input.category)) return "invalid_category";
  if (!validCount(input.points)) return "invalid_points";
  if (!validCount(input.spots) || input.spots < 1) return "invalid_spots";
  return null;
};

export const createTask = (
  id: TaskId,
  input: TaskInput,
  siblings: readonly Task[],
  now: Instant,
): Result<Task, TaskInputError> => {
  const problem = inputProblem(input);
  if (problem !== null) return err(problem);
  const position = siblings.reduce((max, task) => Math.max(max, task.position + 1), 0);
  return ok({
    id,
    projectId: input.projectId,
    title: input.title.trim(),
    category: input.category,
    dueOn: input.dueOn,
    points: input.points,
    spots: input.spots,
    position,
    status: "backlog",
    backlogReason: "none",
    completedOn: null,
    cancelledAt: null,
    createdAt: now,
    updatedAt: now,
  });
};

export type VolunteerColumn = "enrolled" | "preparation" | "in_progress" | "finished";

export const volunteerColumn = (task: Task): VolunteerColumn =>
  task.status === "backlog" ? "enrolled" : task.status;

export const byPosition = (a: Task, b: Task): number => a.position - b.position;
