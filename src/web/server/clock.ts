import type { Clock, Instant } from "@kui/core/shared";
import { jakartaDate } from "@kui/core/shared";

const now = (): Instant => new Date(Date.now()).toISOString() as Instant;

export const systemClock: Clock = { now, today: () => jakartaDate(now()) };
