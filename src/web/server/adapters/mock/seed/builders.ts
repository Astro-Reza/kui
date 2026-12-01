import type { Enrollment, EnrollmentState } from "@kui/core/enrollment";
import type { Division, Position, User } from "@kui/core/people";
import type { Project, ProjectStatus, ProjectType } from "@kui/core/projects";
import { enrollmentId, projectId, taskId, userId, type Instant, type LocalDate } from "@kui/core/shared";
import type { BacklogReason, Task, TaskCategory } from "@kui/core/tasks";
import { at, on } from "./clock";

export const fixtureAdminId = userId("admin-reza");

export const admin = (id: string, name: string, position: Position): User => ({
  id: userId(id),
  role: "admin",
  username: id.replace("admin-", ""),
  name,
  email: `${id.replace("admin-", "")}@kui.unj.ac.id`,
  nim: null,
  position,
  division: null,
  archivedAt: null,
});

export const volunteer = (
  n: number,
  name: string,
  division: Division,
  position: Position = "member",
  archivedAt: Instant | null = null,
): User => ({
  id: userId(`v${String(n)}`),
  role: "volunteer",
  username: name.toLowerCase().replace(/[^a-z]+/g, "."),
  name,
  email: `${name.toLowerCase().replace(/[^a-z]+/g, ".")}@mhs.unj.ac.id`,
  nim: `15126200${String(n).padStart(2, "0")}`,
  position,
  division,
  archivedAt,
});

type Holdable = "planned" | "in_progress";

export const project = (
  id: string,
  title: string,
  type: ProjectType,
  window: readonly [number, number],
  created: number,
  state:
    | { readonly status: Exclude<ProjectStatus, "on_hold">; readonly heldFrom: null }
    | { readonly status: "on_hold"; readonly heldFrom: Holdable },
  pointsTarget = 40,
): Project =>
  state.status === "on_hold"
    ? {
        id: projectId(id),
        title,
        type,
        startsOn: on(window[0]),
        endsOn: on(window[1]),
        pointsTarget,
        createdAt: at(created),
        updatedAt: at(Math.min(0, created + 10)),
        status: "on_hold",
        heldFrom: state.heldFrom,
      }
    : {
        id: projectId(id),
        title,
        type,
        startsOn: on(window[0]),
        endsOn: on(window[1]),
        pointsTarget,
        createdAt: at(created),
        updatedAt: at(Math.min(0, created + 10)),
        status: state.status,
        heldFrom: null,
      };

let taskPosition = 0;

type TaskState =
  | { readonly status: "backlog"; readonly backlogReason: BacklogReason; readonly completedOn: null }
  | {
      readonly status: "preparation" | "in_progress";
      readonly backlogReason: "none";
      readonly completedOn: null;
    }
  | { readonly status: "finished"; readonly backlogReason: "none"; readonly completedOn: LocalDate };

export const openTask = {
  status: "backlog",
  backlogReason: "none",
  completedOn: null,
} as const satisfies TaskState;

export const prepTask = {
  status: "preparation",
  backlogReason: "none",
  completedOn: null,
} as const satisfies TaskState;

export const doingTask = {
  status: "in_progress",
  backlogReason: "none",
  completedOn: null,
} as const satisfies TaskState;

export const doneTask = (day: number): TaskState => ({
  status: "finished",
  backlogReason: "none",
  completedOn: on(day),
});

export const heldTask = {
  status: "backlog",
  backlogReason: "on_hold",
  completedOn: null,
} as const satisfies TaskState;

export const cancelledTask = {
  status: "backlog",
  backlogReason: "cancelled",
  completedOn: null,
} as const satisfies TaskState;

export const task = (
  id: string,
  projectKey: string,
  title: string,
  category: TaskCategory,
  due: number,
  points: number,
  spots: number,
  state: TaskState,
  created = -50,
): Task => {
  taskPosition += 1;
  return {
    id: taskId(id),
    projectId: projectId(projectKey),
    title,
    category,
    dueOn: on(due),
    points,
    spots,
    position: taskPosition,
    createdAt: at(created),
    updatedAt: at(-1),
    ...state,
  };
};

let enrollmentSerial = 0;

export const enrollment = (
  taskKey: string,
  user: number,
  state: EnrollmentState,
  enrolledDay: number,
  review?: { readonly day: number; readonly points: number | null },
): Enrollment => {
  enrollmentSerial += 1;
  return {
    id: enrollmentId(`e${String(enrollmentSerial)}`),
    taskId: taskId(taskKey),
    userId: userId(`v${String(user)}`),
    state,
    enrolledAt: at(enrolledDay),
    withdrawnAt: state === "withdrawn" ? at(enrolledDay + 1) : null,
    reviewedAt: review === undefined ? null : at(review.day),
    reviewedBy: review === undefined ? null : fixtureAdminId,
    confirmedPoints: review?.points ?? null,
  };
};
