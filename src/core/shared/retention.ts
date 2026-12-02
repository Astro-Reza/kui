import { daysBetween, type LocalDate } from "./dates";

export const cancelledRetentionDays = 30;

export const retentionElapsed = (cancelledAt: LocalDate | null, today: LocalDate): boolean =>
  cancelledAt !== null && daysBetween(cancelledAt, today) >= cancelledRetentionDays;
