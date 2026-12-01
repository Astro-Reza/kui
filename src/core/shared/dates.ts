import type { Brand } from "./ids";

export type LocalDate = Brand<string, "LocalDate">;
export type Instant = Brand<string, "Instant">;

export interface Clock {
  today(): LocalDate;
  now(): Instant;
}

const dayMs = 86_400_000;
const jakartaOffsetMs = 7 * 3_600_000;
const localDatePattern = /^\d{4}-\d{2}-\d{2}$/;

const epochDay = (date: LocalDate): number => Date.parse(`${date}T00:00:00Z`) / dayMs;

const fromEpochDay = (day: number): LocalDate =>
  new Date(day * dayMs).toISOString().slice(0, 10) as LocalDate;

export const parseLocalDate = (value: string): LocalDate | null => {
  if (!localDatePattern.test(value)) return null;
  const parsed = Date.parse(`${value}T00:00:00Z`);
  if (Number.isNaN(parsed)) return null;
  return fromEpochDay(parsed / dayMs) === value ? (value as LocalDate) : null;
};

export const parseInstant = (value: string): Instant | null => {
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? null : (new Date(parsed).toISOString() as Instant);
};

export const addDays = (date: LocalDate, days: number): LocalDate => fromEpochDay(epochDay(date) + days);

export const daysBetween = (from: LocalDate, to: LocalDate): number => epochDay(to) - epochDay(from);

export const jakartaDate = (instant: Instant): LocalDate =>
  new Date(Date.parse(instant) + jakartaOffsetMs).toISOString().slice(0, 10) as LocalDate;

export const fixedClock = (now: Instant): Clock => ({
  now: () => now,
  today: () => jakartaDate(now),
});
