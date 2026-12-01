import { addDays, type Instant, type LocalDate } from "@kui/core/shared";

export const fixtureNow = "2027-12-08T02:00:00.000Z" as Instant;
export const fixtureToday = "2027-12-08" as LocalDate;

const dayMs = 86_400_000;

export const at = (days: number): Instant =>
  new Date(Date.parse(fixtureNow) + days * dayMs).toISOString() as Instant;

export const on = (days: number): LocalDate => addDays(fixtureToday, days);
