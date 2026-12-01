import { addDays, daysBetween, type LocalDate } from "./dates";

export interface Period {
  readonly start: LocalDate;
  readonly end: LocalDate;
}

export type PeriodKind = "4w" | "quarter" | "year";

const lengthInDays: Record<PeriodKind, number> = { "4w": 28, quarter: 91, year: 364 };

export const periodEnding = (kind: PeriodKind, today: LocalDate): Period => ({
  start: addDays(today, 1 - lengthInDays[kind]),
  end: today,
});

export const periodLength = (period: Period): number => daysBetween(period.start, period.end) + 1;

export const previousPeriod = (period: Period): Period => ({
  start: addDays(period.start, -periodLength(period)),
  end: addDays(period.start, -1),
});

export const inPeriod = (date: LocalDate, period: Period): boolean =>
  date >= period.start && date <= period.end;

export const weeksOf = (period: Period): Period[] =>
  Array.from({ length: Math.ceil(periodLength(period) / 7) }, (_, index) => {
    const start = addDays(period.start, index * 7);
    const end = addDays(start, 6);
    return { start, end: end > period.end ? period.end : end };
  });

export const membershipYear = (today: LocalDate): Period => {
  const year = today.slice(0, 4);
  return { start: `${year}-01-01` as LocalDate, end: `${year}-12-31` as LocalDate };
};
