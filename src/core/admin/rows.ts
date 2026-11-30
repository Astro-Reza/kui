import { isActiveEnrollment } from "../enrollment/enrollment";
import { activeVolunteers, type Division, type Position, type Volunteer } from "../people/user";
import type { Project, ProjectStatus, ProjectType } from "../projects/project";
import { competitionRank, isConfirmedIn, performancePoints } from "../points/totals";
import {
  daysBetween,
  periodLength,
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
  readonly tasksDone: number;
  readonly activeTasks: number;
  readonly averageWeeklyPoints: number;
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

export interface RankedVolunteer {
  readonly volunteer: Volunteer;
  readonly standing: VolunteerStanding;
}

export const rankedVolunteers = (snapshot: Snapshot, period: Period): RankedVolunteer[] => {
  const unfinished = new Set(snapshot.tasks.filter((t) => t.status !== "finished").map((t) => t.id));
  const weeks = periodLength(period) / 7;
  const scored = activeVolunteers(snapshot.users).map((volunteer) => {
    const mine = snapshot.enrollments.filter((e) => e.userId === volunteer.id);
    return { volunteer, mine, points: performancePoints(mine, period) };
  });
  const field = scored.map((s) => s.points);
  return scored
    .map(({ volunteer, mine, points }) => ({
      volunteer,
      standing: {
        userId: volunteer.id,
        name: volunteer.name,
        division: volunteer.division,
        position: volunteer.position,
        points,
        rank: competitionRank(points, field),
        divisionRank: competitionRank(
          points,
          scored.filter((s) => s.volunteer.division === volunteer.division).map((s) => s.points),
        ),
        tasksDone: mine.filter((e) => isConfirmedIn(e, period)).length,
        activeTasks: mine.filter((e) => e.state === "enrolled" && unfinished.has(e.taskId)).length,
        averageWeeklyPoints: points / weeks,
      },
    }))
    .sort((a, b) => a.standing.rank - b.standing.rank || a.standing.name.localeCompare(b.standing.name));
};

export const standings = (snapshot: Snapshot, period: Period): VolunteerStanding[] =>
  rankedVolunteers(snapshot, period).map((r) => r.standing);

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
  b.createdAt.localeCompare(a.createdAt);
