import type { ProjectStatus, ProjectType } from "@kui/core/projects";

export interface ProjectControlView {
  readonly id: string;
  readonly title: string;
  readonly type: ProjectType;
  readonly status: ProjectStatus;
  readonly pointsTarget: number;
  readonly startsOn: string;
  readonly endsOn: string;
  readonly allowedStatuses: readonly ProjectStatus[];
}

export const statusLabel: Readonly<Record<ProjectStatus, string>> = {
  planned: "Planned",
  in_progress: "In-Progress",
  on_hold: "On Hold",
  cancelled: "Cancelled",
  finished: "Finished",
};

export const statusAction: Readonly<Partial<Record<ProjectStatus, string>>> = {
  in_progress: "Start project",
  finished: "Mark finished",
  on_hold: "Put on hold",
  cancelled: "Cancel project",
  planned: "Return to planned",
};

export const actionMessage = (error: string): string => {
  const messages: Readonly<Record<string, string>> = {
    illegal_transition: "That status change is not allowed right now.",
    invalid_target: "Points target must be a whole number, 0 or more.",
    cancelled: "Cancelled projects cannot be edited.",
    not_cancelled: "Only a cancelled project can be reactivated.",
    expired: "The reactivation window has passed.",
    not_found: "That project was not found.",
    unauthorized: "You do not have permission to do that.",
    unavailable: "The server is unavailable. Try again.",
  };
  return messages[error] ?? "Something went wrong. Try again.";
};
