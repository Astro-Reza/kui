import fc from "fast-check";
import { describe, expect, test } from "vitest";
import type { Instant } from "../shared";
import { lockout, lockoutLimit, lockoutWindowMs, type SignInFailure } from "./lockout";

const base = Date.UTC(2027, 11, 8, 1, 0, 0);
const at = (ms: number): Instant => new Date(base + ms).toISOString() as Instant;
const failure = (ms: number): SignInFailure => ({ username: "rani", at: at(ms) });
const offsets = fc.array(fc.integer({ min: 0, max: 3 * lockoutWindowMs }), { maxLength: 12 });

const reference = (times: number[], now: number): number | null => {
  const sorted = times.filter((t) => t <= now).sort((a, b) => a - b);
  let until: number | null = null;
  for (let i = lockoutLimit - 1; i < sorted.length; i += 1) {
    const fifth = sorted[i] ?? 0;
    const first = sorted[i - lockoutLimit + 1] ?? 0;
    if (fifth - first < lockoutWindowMs && fifth + lockoutWindowMs > now)
      until = Math.max(until ?? 0, fifth + lockoutWindowMs);
  }
  return until;
};

describe("lockout", () => {
  test("INV-S5 five failures within fifteen minutes lock until fifteen minutes after the fifth", () => {
    fc.assert(
      fc.property(offsets, fc.integer({ min: 0, max: 4 * lockoutWindowMs }), (times, now) => {
        const expected = reference(times, now);
        const result = lockout(times.map(failure), at(now));
        expect(result).toEqual(expected === null ? { locked: false } : { locked: true, until: at(expected) });
      }),
    );
  });

  test("INV-S5 the lock holds even after the first failure leaves the window", () => {
    const times = [0, 60_000, 120_000, 180_000, 240_000];
    expect(lockout(times.map(failure), at(lockoutWindowMs + 1000))).toEqual({
      locked: true,
      until: at(240_000 + lockoutWindowMs),
    });
    expect(lockout(times.map(failure), at(240_000 + lockoutWindowMs))).toEqual({ locked: false });
  });

  test("INV-S5 an empty history after a successful sign-in is never locked", () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: lockoutWindowMs }), (now) => {
        expect(lockout([], at(now))).toEqual({ locked: false });
      }),
    );
  });

  test("INV-S5 failures spread wider than the window never lock", () => {
    const times = [0, 4, 8, 12, 16].map((m) => m * 60_000 * 4);
    expect(lockout(times.map(failure), at(times[4] ?? 0))).toEqual({ locked: false });
  });
});
