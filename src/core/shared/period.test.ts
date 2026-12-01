import fc from "fast-check";
import { describe, expect, test } from "vitest";
import type { LocalDate } from "./dates";
import { inPeriod, membershipYear, periodEnding, periodLength, previousPeriod, weeksOf } from "./period";

const day = fc
  .integer({ min: 0, max: 40_000 })
  .map((n) => new Date(Date.UTC(2000, 0, 1) + n * 86_400_000).toISOString().slice(0, 10) as LocalDate);
const kind = fc.constantFrom("4w" as const, "quarter" as const, "year" as const);

describe("period", () => {
  test("INV-A2 the previous period has the same length and ends the day before", () => {
    fc.assert(
      fc.property(day, kind, (today, k) => {
        const period = periodEnding(k, today);
        const previous = previousPeriod(period);
        expect(periodLength(previous)).toBe(periodLength(period));
        expect(inPeriod(period.start, previous)).toBe(false);
        expect(periodLength({ start: previous.start, end: period.end })).toBe(2 * periodLength(period));
      }),
    );
  });

  test("weeksOf covers the period in seven-day weeks", () => {
    fc.assert(
      fc.property(day, kind, (today, k) => {
        const period = periodEnding(k, today);
        const weeks = weeksOf(period);
        expect(weeks.reduce((sum, w) => sum + periodLength(w), 0)).toBe(periodLength(period));
        expect(weeks[0]?.start).toBe(period.start);
        expect(weeks.at(-1)?.end).toBe(period.end);
      }),
    );
    expect(weeksOf({ start: "2027-12-01" as LocalDate, end: "2027-12-09" as LocalDate }).at(-1)).toEqual({
      start: "2027-12-08",
      end: "2027-12-09",
    });
  });

  test("membershipYear is the calendar year", () => {
    expect(membershipYear("2027-12-08" as LocalDate)).toEqual({ start: "2027-01-01", end: "2027-12-31" });
  });
});
