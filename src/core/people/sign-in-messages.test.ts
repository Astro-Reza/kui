import { describe, expect, test } from "vitest";
import type { Instant } from "../shared";
import { signInLockoutBody } from "./sign-in-messages";

describe("signInLockoutBody", () => {
  test("INV-S5 shows unlock clock time in Asia/Jakarta, not a countdown", () => {
    const until = "2027-12-08T11:25:00.000Z" as Instant;
    expect(signInLockoutBody(until)).toBe("Try again after 18:25.");
  });
});
