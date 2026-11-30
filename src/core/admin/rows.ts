import { isActiveEnrollment } from "../enrollment/enrollment";
import { activeVolunteers, type Division, type Position } from "../people/user";
import type { Project, ProjectStatus, ProjectType } from "../projects/project";
import { pointsByUser, ranks } from "../points/totals";
import {
  daysBetween,
  type Instant,
  type LocalDate,
  type Period,
  type ProjectId,
  type TaskId,
  type UserId,
} from "../shared";
import {
  isCancelled,
  type BacklogReason,
  type Task,
  type TaskCategory,
  type TaskStatus,
} from "../tasks/task";
import type { Snapshot } from "./snapshot";

export interface VolunteerStanding {
  readonly userId: UserId;
  readonly name: string;
  readonly division: Division;
  readonly position: Position;
  readonly points: number;
  readonly rank: number;
  readonly divisionRank: number;
}

export interface ProjectCard {
  readonly id: ProjectId;
  readonly title: string;
  readonly type: ProjectType;
  readonly status: ProjectStatus;
  readonly startsOn: LocalDate;
  readonly endsOn: LocalDate;
  readonly pointsTarget: number;
  readonly createdAt: Instant;
  readonly updatedAt: Instant;
  readonly tasksTotal: number;
  readonly tasksFinished: number;
  readonly progress: number | null;
  readonly contributors: number;
}

export interface TaskRow {
  readonly id: TaskId;
  readonly title: string;
  readonly projectId: ProjectId;
  readonly projectTitle: string;
  readonly category: TaskCategory;
  readonly status: TaskStatus;
  readonly backlogReason: BacklogReason;
  readonly dueOn: LocalDate;
  readonly daysLeft: number;
  readonly completedOn: LocalDate | null;
  readonly points: number;
  readonly spots: number;
  readonly spotsLeft: number;
  readonly enrolled: number;
  readonly inReview: number;
  readonly confirmed: number;
  readonly volunteers: readonly { readonly userId: UserId; readonly name: string }[];
  readonly position: number;
  readonly updatedAt: Instant;
}

export const standings = (snapshot: Snapshot, period: Period): VolunteerStanding[] => {
  const volunteers = activeVolunteers(snapshot.users);
  const points = pointsByUser(volunteers, snapshot.enrollments, period);
  const overall = ranks(volunteers, points);
  const withinDivision = (division: Division): Map<UserId, number> =>
    ranks(
      volunteers.filter((v) => v.division === division),
      points,
    );
  const divisionRanks = new Map([
    ["media_design", withinDivision("media_design")],
    ["administration", withinDivision("administration")],
  ] as const);
  return volunteers
    .map((v) => ({
      userId: v.id,
      name: v.name,
      division: v.division,
      position: v.position,
      points: points.get(v.id) ?? 0,
      rank: overall.get(v.id) ?? 0,
      divisionRank: divisionRanks.get(v.division)?.get(v.id) ?? 0,
    }))
    .sort((a, b) => a.rank - b.rank || a.name.localeCompare(b.name));
};

export const projectCard = (snapshot: Snapshot, project: Project): ProjectCard => {
  const tasks = snapshot.tasks.filter((t) => t.projectId === project.id && !isCancelled(t));
  const taskIds = new Set(tasks.map((t) => t.id));
  const finished = tasks.filter((t) => t.status === "finished").length;
  const contributors = new Set(
    snapshot.enrollments.filter((e) => taskIds.has(e.taskId) && isActiveEnrollment(e)).map((e) => e.userId),
  ).size;
  return {
    id: project.id,
    title: project.title,
    type: project.type,
    status: project.status,
    startsOn: project.startsOn,
    endsOn: project.endsOn,
    pointsTarget: project.pointsTarget,
    createdAt: project.createdAt,
    updatedAt: project.updatedAt,
    tasksTotal: tasks.length,
    tasksFinished: finished,
    progress: tasks.length === 0 ? null : finished / tasks.length,
    contributors,
  };
};

export const taskRow = (snapshot: Snapshot, task: Task, today: LocalDate): TaskRow => {
  const mine = snapshot.enrollments.filter((e) => e.taskId === task.id);
  const count = (state: string): number => mine.filter((e) => e.state === state).length;
  const active = mine.filter(isActiveEnrollment);
  return {
    id: task.id,
    title: task.title,
    projectId: task.projectId,
    projectTitle: snapshot.projects.find((p) => p.id === task.projectId)?.title ?? "",
    category: task.category,
    status: task.status,
    backlogReason: task.backlogReason,
    dueOn: task.dueOn,
    daysLeft: daysBetween(today, task.dueOn),
    completedOn: task.completedOn,
    points: task.points,
    spots: task.spots,
    spotsLeft: Math.max(0, task.spots - active.length),
    enrolled: count("enrolled"),
    inReview: count("in_review"),
    confirmed: count("confirmed"),
    volunteers: active.map((e) => ({
      userId: e.userId,
      name: snapshot.users.find((u) => u.id === e.userId)?.name ?? "",
    })),
    position: task.position,
    updatedAt: task.updatedAt,
  };
};

export const newestFirst = <T extends { readonly createdAt: Instant }>(a: T, b: T): number =>
  a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : 0;
