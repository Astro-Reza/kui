import {
  activeVolunteerCount,
  averagePointsPerWeek,
  compare,
  completedOnTime,
  tasksCompleted,
  weeklySeries,
  type Comparison,
} from "../analytics/metrics";
import { activeVolunteers, divisions, type Division } from "../people/user";
import { confirmedIn } from "../points/totals";
import { periodEnding, previousPeriod, type LocalDate, type Period, type PeriodKind } from "../shared";
import { taskStatuses, type TaskStatus } from "../tasks/task";
import { projectCard, standings, type ProjectCard, type VolunteerStanding } from "./rows";
import type { Snapshot } from "./snapshot";

export interface AnalyticsKpis {
  readonly period: Period;
  readonly previous: Period;
  readonly activeVolunteers: Comparison;
  readonly tasksCompleted: Comparison;
  readonly averagePointsPerWeek: Comparison;
  readonly completedOnTime: Comparison;
}

export interface WeeklyPoints {
  readonly current: readonly (number | null)[];
  readonly previous: readonly (number | null)[];
}

export interface DivisionShare {
  readonly division: Division;
  readonly volunteers: number;
  readonly points: number;
}

export type TasksByStatus = Readonly<Record<TaskStatus | "on_hold" | "cancelled", number>>;

export const analyticsPeriod = (kind: PeriodKind, today: LocalDate): Period => periodEnding(kind, today);

export const analyticsKpis = (snapshot: Snapshot, period: Period): AnalyticsKpis => {
  const volunteers = activeVolunteers(snapshot.users);
  return {
    period,
    previous: previousPeriod(period),
    activeVolunteers: compare(period, (p) => activeVolunteerCount(volunteers, snapshot.enrollments, p)),
    tasksCompleted: compare(period, (p) => tasksCompleted(snapshot.tasks, p)),
    averagePointsPerWeek: compare(period, (p) =>
      averagePointsPerWeek(volunteers.length, snapshot.enrollments, p),
    ),
    completedOnTime: compare(period, (p) => completedOnTime(snapshot.tasks, p)),
  };
};

export const weeklyPoints = (snapshot: Snapshot, period: Period): WeeklyPoints => {
  const count = activeVolunteers(snapshot.users).length;
  return {
    current: weeklySeries(count, snapshot.enrollments, period),
    previous: weeklySeries(count, snapshot.enrollments, previousPeriod(period)),
  };
};

export const topVolunteers = (snapshot: Snapshot, period: Period): VolunteerStanding[] =>
  standings(snapshot, period);

export const divisionShares = (snapshot: Snapshot, period: Period): DivisionShare[] => {
  const volunteers = activeVolunteers(snapshot.users);
  return divisions.map((division) => {
    const members = new Set(volunteers.filter((v) => v.division === division).map((v) => v.id));
    return {
      division,
      volunteers: members.size,
      points: snapshot.enrollments
        .filter((e) => members.has(e.userId))
        .reduce((sum, e) => sum + confirmedIn(e, period), 0),
    };
  });
};

export const tasksByStatus = (snapshot: Snapshot): TasksByStatus => {
  const counts = Object.fromEntries(
    taskStatuses.map((status) => [status, snapshot.tasks.filter((t) => t.status === status).length]),
  ) as Record<TaskStatus, number>;
  const backlog = (reason: "on_hold" | "cancelled"): number =>
    snapshot.tasks.filter((t) => t.status === "backlog" && t.backlogReason === reason).length;
  return { ...counts, on_hold: backlog("on_hold"), cancelled: backlog("cancelled") };
};

export const activeProjects = (snapshot: Snapshot): ProjectCard[] =>
  snapshot.projects
    .filter((p) => p.status === "planned" || p.status === "in_progress")
    .map((p) => projectCard(snapshot, p));
