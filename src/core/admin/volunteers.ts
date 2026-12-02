import type { Division, Position } from "../people/user";
import { jakartaDate, membershipYear, type Instant, type LocalDate, type UserId } from "../shared";
import { rankedVolunteers } from "./rows";
import type { Snapshot } from "./snapshot";

export interface VolunteerFilter {
  readonly query: string;
  readonly division: Division | "all";
  readonly positions: readonly Position[];
}

export interface VolunteerRow {
  readonly id: UserId;
  readonly name: string;
  readonly username: string;
  readonly email: string;
  readonly nim: string | null;
  readonly division: Division;
  readonly position: Position;
  readonly points: number;
  readonly rank: number;
  readonly activeTasks: number;
  readonly lastActiveOn: LocalDate | null;
  readonly lastActiveAt: Instant | null;
}

export interface VolunteerTable {
  readonly today: LocalDate;
  readonly now: Instant;
  readonly topPoints: number;
  readonly rows: readonly VolunteerRow[];
}

const latest = (instants: readonly (Instant | null)[]): Instant | null =>
  instants.reduce<Instant | null>((max, at) => (at !== null && (max === null || at > max) ? at : max), null);

export const volunteerTable = (
  snapshot: Snapshot,
  filter: VolunteerFilter,
  today: LocalDate,
  now: Instant,
): VolunteerTable => {
  const all = rankedVolunteers(snapshot, membershipYear(today));
  const needle = filter.query.trim().toLowerCase();
  const rows = all.flatMap(({ volunteer: user, standing }) => {
    const matches =
      (user.name.toLowerCase().includes(needle) || user.email.toLowerCase().includes(needle)) &&
      (filter.division === "all" || filter.division === standing.division) &&
      (filter.positions.length === 0 || filter.positions.includes(standing.position));
    if (!matches) return [];
    const mine = snapshot.enrollments.filter((e) => e.userId === user.id);
    const last = latest(mine.flatMap((e) => [e.enrolledAt, e.withdrawnAt, e.reviewedAt]));
    return [
      {
        id: user.id,
        name: user.name,
        username: user.username,
        email: user.email,
        nim: user.nim,
        division: standing.division,
        position: standing.position,
        points: standing.points,
        rank: standing.rank,
        activeTasks: standing.activeTasks,
        lastActiveOn: last === null ? null : jakartaDate(last),
        lastActiveAt: last,
      },
    ];
  });
  return { today, now, topPoints: all[0]?.standing.points ?? 0, rows };
};
