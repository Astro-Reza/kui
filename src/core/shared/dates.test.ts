import fc from "fast-check";
import { describe, expect, test } from "vitest";
import {
  addDays,
  daysBetween,
  fixedClock,
  jakartaDate,
  parseInstant,
  parseLocalDate,
  type LocalDate,
} from "./dates";

const day = fc
  .integer({ min: 0, max: 40_000 })
  .map((n) => new Date(Date.UTC(2000, 0, 1) + n * 86_400_000).toISOString().slice(0, 10) as LocalDate);

describe("dates", () => {
  test("addDays and daysBetween are inverse", () => {
    fc.assert(
      fc.property(day, fc.integer({ min: -5000, max: 5000 }), (date, n) => {
        expect(daysBetween(date, addDays(date, n))).toBe(n);
      }),
    );
  });

  test("parseLocalDate accepts real calendar dates only", () => {
    fc.assert(
      fc.property(day, (date) => {
        expect(parseLocalDate(date)).toBe(date);
      }),
    );
    expect(parseLocalDate("2027-02-30")).toBeNull();
    expect(parseLocalDate("2027-2-3")).toBeNull();
    expect(parseLocalDate("9999-99-99")).toBeNull();
  });

  test("parseInstant normalizes to UTC ISO and rejects garbage", () => {
    expect(parseInstant("2027-12-08T08:00:00+07:00")).toBe("2027-12-08T01:00:00.000Z");
    expect(parseInstant("not a date")).toBeNull();
  });

  test("jakartaDate shifts by seven hours", () => {
    expect(jakartaDate("2027-12-07T16:59:59.000Z" as never)).toBe("2027-12-07");
    expect(jakartaDate("2027-12-07T17:00:00.000Z" as never)).toBe("2027-12-08");
  });

  test("fixedClock returns its instant and the Jakarta date", () => {
    const clock = fixedClock("2027-12-08T03:00:00.000Z" as never);
    expect(clock.now()).toBe("2027-12-08T03:00:00.000Z");
    expect(clock.today()).toBe("2027-12-08");
  });
});
