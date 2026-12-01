import type { DivisionShare, TasksByStatus, VolunteerStanding } from "@kui/core/admin";
import type { Position } from "@kui/core/people";
import type { Result } from "@kui/core/shared";
import { divisionOrder } from "./division";
import type {
  DivisionCount,
  DivisionTopPerformer,
  RankedVolunteer,
  SourceResult,
  TaskStatusCounts,
} from "./model";

const positionLabel: Readonly<Record<Position, string>> = {
  ketua_tim: "Team lead",
  sekretaris: "Secretary",
  ketua_hospitality: "Head of Hospitality",
  ketua_media_design: "Division head",
  ketua_administration: "Division head",
  member: "Member",
  staff: "Staff",
};

export const mapped = <T, U>(result: Result<T, unknown>, map: (value: T) => U): SourceResult<U> =>
  result.ok ? { ok: true, value: map(result.value) } : { ok: false };

export const ranked = (standings: readonly VolunteerStanding[]): RankedVolunteer[] =>
  standings.slice(0, 6).map((standing) => ({
    id: standing.userId,
    rank: standing.rank,
    name: standing.name,
    division: standing.division,
    points: standing.points,
  }));

export const performers = (standings: readonly VolunteerStanding[]): DivisionTopPerformer[] =>
  divisionOrder.flatMap((division) => {
    const first = standings.find((standing) => standing.division === division);
    return first === undefined || first.points === 0
      ? []
      : [
          {
            division,
            name: first.name,
            position: positionLabel[first.position],
            points: first.points,
            tasksDone: first.tasksDone,
            activeTasks: first.activeTasks,
            averageWeeklyPoints: first.averageWeeklyPoints,
          },
        ];
  });

export const divisionCounts = (shares: readonly DivisionShare[]): DivisionCount[] =>
  shares.map((share) => ({ division: share.division, volunteers: share.volunteers }));

export const statusCounts = (counts: TasksByStatus): TaskStatusCounts => ({
  finished: counts.finished,
  inProgress: counts.in_progress,
  backlog: counts.backlog,
  preparation: counts.preparation,
  onHold: counts.on_hold,
  cancelled: counts.cancelled,
});
