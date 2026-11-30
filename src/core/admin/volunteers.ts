import type { Division, Position } from "../people/user";
import { jakartaDate, membershipYear, type Instant, type LocalDate, type UserId } from "../shared";
import { standings } from "./rows";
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
}

export interface VolunteerTable {
  readonly topPoints: number;
  readonly rows: readonly VolunteerRow[];
}

const latest = (instants: readonly (Instant | null)[]): Instant | null =>
  instants.reduce<Instant | null>((max, at) => (at !== null && (max === null || at > max) ? at : max), null);

export const volunteerTable = (
  snapshot: Snapshot,
  filter: VolunteerFilter,
  today: LocalDate,
): VolunteerTable => {
  const all = standings(snapshot, membershipYear(today));
  const needle = filter.query.trim().toLowerCase();
  const finished = new Set(snapshot.tasks.filter((t) => t.status === "finished").map((t) => t.id));
  const rows = all.flatMap((standing) => {
    const user = snapshot.users.find((u) => u.id === standing.userId);
    if (user === undefined) return [];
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
        activeTasks: mine.filter((e) => e.state === "enrolled" && !finished.has(e.taskId)).length,
        lastActiveOn: last === null ? null : jakartaDate(last),
      },
    ];
  });
  return { topPoints: all[0]?.points ?? 0, rows };
};
