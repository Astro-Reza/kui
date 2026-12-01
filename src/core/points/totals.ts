import type { Enrollment } from "../enrollment/enrollment";
import type { User } from "../people/user";
import { inPeriod, jakartaDate, type Period, type UserId } from "../shared";

export const isConfirmedIn = (enrollment: Enrollment, period: Period): boolean =>
  enrollment.state === "confirmed" &&
  enrollment.reviewedAt !== null &&
  inPeriod(jakartaDate(enrollment.reviewedAt), period);

export const confirmedIn = (enrollment: Enrollment, period: Period): number =>
  isConfirmedIn(enrollment, period) ? (enrollment.confirmedPoints ?? 0) : 0;

export const performancePoints = (enrollments: readonly Enrollment[], period: Period): number =>
  enrollments.reduce((sum, e) => sum + confirmedIn(e, period), 0);

export const pointsByUser = (
  users: readonly User[],
  enrollments: readonly Enrollment[],
  period: Period,
): Map<UserId, number> => {
  const totals = new Map<UserId, number>(users.map((user) => [user.id, 0]));
  for (const e of enrollments) {
    const current = totals.get(e.userId);
    if (current !== undefined) totals.set(e.userId, current + confirmedIn(e, period));
  }
  return totals;
};

export const competitionRank = (points: number, field: readonly number[]): number =>
  1 + field.filter((other) => other > points).length;

export const ranks = (
  volunteers: readonly User[],
  points: ReadonlyMap<UserId, number>,
): Map<UserId, number> => {
  const ranked = volunteers
    .filter((v) => v.role === "volunteer" && v.archivedAt === null)
    .map((v) => ({ id: v.id, points: points.get(v.id) ?? 0 }));
  const field = ranked.map((v) => v.points);
  return new Map(ranked.map((v) => [v.id, competitionRank(v.points, field)]));
};
