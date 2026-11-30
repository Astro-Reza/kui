import type { Enrollment } from "../enrollment/enrollment";
import type { User } from "../people/user";
import { confirmedIn } from "../points/totals";
import { inPeriod, jakartaDate, periodLength, previousPeriod, weeksOf, type Period } from "../shared";
import type { Task } from "../tasks/task";

export interface Comparison {
  readonly current: number | null;
  readonly previous: number | null;
}

export const compare = (period: Period, measure: (period: Period) => number | null): Comparison => ({
  current: measure(period),
  previous: measure(previousPeriod(period)),
});

const finishedIn = (tasks: readonly Task[], period: Period): Task[] =>
  tasks.filter((t) => t.completedOn !== null && inPeriod(t.completedOn, period));

export const tasksCompleted = (tasks: readonly Task[], period: Period): number =>
  finishedIn(tasks, period).length;

export const completedOnTime = (tasks: readonly Task[], period: Period): number | null => {
  const finished = finishedIn(tasks, period);
  if (finished.length === 0) return null;
  return finished.filter((t) => t.completedOn !== null && t.completedOn <= t.dueOn).length / finished.length;
};

const touched = (e: Enrollment, period: Period): boolean =>
  [e.enrolledAt, e.withdrawnAt, e.reviewedAt].some((at) => at !== null && inPeriod(jakartaDate(at), period));

export const activeVolunteerCount = (
  volunteers: readonly User[],
  enrollments: readonly Enrollment[],
  period: Period,
): number => {
  const ids = new Set(volunteers.map((v) => v.id));
  return new Set(enrollments.filter((e) => ids.has(e.userId) && touched(e, period)).map((e) => e.userId))
    .size;
};

export const confirmedPointsIn = (enrollments: readonly Enrollment[], period: Period): number =>
  enrollments.reduce((sum, e) => sum + confirmedIn(e, period), 0);

export const averagePointsPerWeek = (
  volunteerCount: number,
  enrollments: readonly Enrollment[],
  period: Period,
): number | null =>
  volunteerCount === 0
    ? null
    : confirmedPointsIn(enrollments, period) / volunteerCount / (periodLength(period) / 7);

export const weeklySeries = (
  volunteerCount: number,
  enrollments: readonly Enrollment[],
  period: Period,
): (number | null)[] =>
  weeksOf(period).map((week) => averagePointsPerWeek(volunteerCount, enrollments, week));
