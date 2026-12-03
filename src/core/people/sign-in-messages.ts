import type { Instant } from "../shared";

export const signInGenericError = "Username or password is incorrect.";

export const signInRateLimitTitle = "Too many sign-in attempts";

const jakartaUnlockLabel = (until: Instant): string =>
  new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Jakarta",
  }).format(new Date(until));

export const signInLockoutBody = (until: Instant): string => `Try again after ${jakartaUnlockLabel(until)}.`;

export const signInSessionExpiredTitle = "Your session ended";

export const signInSessionExpiredBody = "Sign in again to continue.";
