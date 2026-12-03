import type { EnrollmentState } from "@kui/core/enrollment";
import type { BacklogReason, TaskStatus } from "@kui/core/tasks";

interface ReviewRow {
  readonly id: string;
  readonly name: string;
  readonly state: EnrollmentState;
}

export interface TaskControlView {
  readonly id: string;
  readonly title: string;
  readonly projectTitle: string;
  readonly status: TaskStatus;
  readonly backlogReason: BacklogReason;
  readonly points: number;
  readonly cancelledAt: string | null;
  readonly enrollments: readonly ReviewRow[];
  readonly nextStatus: TaskStatus | null;
}

export const statusLabel: Readonly<Record<TaskStatus, string>> = {
  backlog: "Backlog",
  preparation: "Preparation",
  in_progress: "In-Progress",
  finished: "Finished",
};

export const backlogLabels: Readonly<Record<BacklogReason, string>> = {
  none: "Active",
  on_hold: "On hold",
  cancelled: "Cancelled",
};

const step: Readonly<Partial<Record<TaskStatus, TaskStatus>>> = {
  backlog: "preparation",
  preparation: "in_progress",
  in_progress: "finished",
};

export const nextTaskStatus = (status: TaskStatus, backlogReason: BacklogReason): TaskStatus | null => {
  if (status === "finished") return null;
  if (status === "backlog" && backlogReason !== "none") return null;
  return step[status] ?? null;
};

export const advanceLabel = (status: TaskStatus): string | null => {
  const next = step[status];
  return next === undefined ? null : `Move to ${statusLabel[next]}`;
};

export const canAdvance = (view: TaskControlView): boolean => view.nextStatus !== null;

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
    unavailable: "The server is unavailable. Try again.",
  };
  return messages[error] ?? "Something went wrong. Try again.";
};
