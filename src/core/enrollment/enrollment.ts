import type { EnrollmentId, Instant, TaskId, UserId } from "../shared";

export const enrollmentStates = ["enrolled", "withdrawn", "in_review", "confirmed", "rejected"] as const;
export type EnrollmentState = (typeof enrollmentStates)[number];

export interface Enrollment {
  readonly id: EnrollmentId;
  readonly taskId: TaskId;
  readonly userId: UserId;
  readonly state: EnrollmentState;
  readonly enrolledAt: Instant;
  readonly withdrawnAt: Instant | null;
  readonly reviewedAt: Instant | null;
  readonly reviewedBy: UserId | null;
  readonly confirmedPoints: number | null;
}

export const isActiveEnrollment = (enrollment: Enrollment): boolean =>
  enrollment.state === "enrolled" || enrollment.state === "in_review" || enrollment.state === "confirmed";

export const activeCount = (enrollments: readonly Enrollment[], task: TaskId): number =>
  enrollments.filter((e) => e.taskId === task && isActiveEnrollment(e)).length;
