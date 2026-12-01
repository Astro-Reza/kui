import type { Instant } from "../shared";

export interface SignInFailure {
  readonly username: string;
  readonly at: Instant;
}

export const lockoutLimit = 5;
export const lockoutWindowMs = 15 * 60_000;

export type Lockout = { readonly locked: false } | { readonly locked: true; readonly until: Instant };

export const lockout = (failures: readonly SignInFailure[], now: Instant): Lockout => {
  const nowMs = Date.parse(now);
  const times = failures
    .map((failure) => Date.parse(failure.at))
    .filter((at) => at <= nowMs)
    .sort((a, b) => a - b);
  const until = times.reduce((latest, at, index) => {
    const first = times[index - (lockoutLimit - 1)];
    return first !== undefined && at - first < lockoutWindowMs
      ? Math.max(latest, at + lockoutWindowMs)
      : latest;
  }, Number.NEGATIVE_INFINITY);
  return until > nowMs
    ? { locked: true, until: new Date(until).toISOString() as Instant }
    : { locked: false };
};
