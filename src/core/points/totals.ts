import type { Enrollment } from "../enrollment/enrollment";
import type { User } from "../people/user";
import { inPeriod, jakartaDate, type Period, type UserId } from "../shared";

export const confirmedIn = (enrollment: Enrollment, period: Period): number =>
  enrollment.state === "confirmed" &&
  enrollment.reviewedAt !== null &&
  inPeriod(jakartaDate(enrollment.reviewedAt), period)
    ? (enrollment.confirmedPoints ?? 0)
    : 0;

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

export const ranks = (
  volunteers: readonly User[],
  points: ReadonlyMap<UserId, number>,
): Map<UserId, number> => {
  const ranked = volunteers
    .filter((v) => v.role === "volunteer" && v.archivedAt === null)
    .map((v) => ({ id: v.id, points: points.get(v.id) ?? 0 }));
  return new Map(ranked.map((v) => [v.id, 1 + ranked.filter((other) => other.points > v.points).length]));
};
