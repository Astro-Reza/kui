import type {
  ProjectCard,
  TaskRow,
  TopPerformers as CoreTopPerformers,
  VolunteerStanding,
} from "@kui/core/admin";
import type { Result } from "@kui/core/shared";
import { projectHref, taskHref } from "./links";
import type { LatestProject, OngoingProject, PanelLoad, TopPerformers, UpcomingTask } from "./model";

export const toPanelLoad = <T, V, E>(result: Result<T, E>, view: (value: T) => V): PanelLoad<V> =>
  result.ok ? { status: "ready", data: view(result.value) } : { status: "error" };

const scored = (standing: VolunteerStanding | null) =>
  standing === null || standing.points <= 0 ? null : { name: standing.name, points: standing.points };

export const toTopPerformers = (top: CoreTopPerformers): TopPerformers => ({
  overall: scored(top.overall),
  divisions: [
    { division: "administration", performer: scored(top.byDivision.administration) },
    { division: "media_design", performer: scored(top.byDivision.media_design) },
  ],
});

export const toOngoingProjects = (cards: readonly ProjectCard[]): readonly OngoingProject[] =>
  cards.map((card) => ({
    id: card.id,
    title: card.title,
    progress: card.progress ?? 0,
    startsOn: card.startsOn,
    endsOn: card.endsOn,
  }));

export const toLatestProjects = (cards: readonly ProjectCard[]): readonly LatestProject[] =>
  cards.map((card) => ({
    id: card.id,
    href: projectHref(card.id),
    title: card.title,
    type: card.type,
    startsOn: card.startsOn,
    endsOn: card.endsOn,
    contributors: card.contributors,
    updatedAt: card.updatedAt,
  }));

export const toUpcomingTasks = (rows: readonly TaskRow[]): readonly UpcomingTask[] =>
  rows.map((row) => ({
    id: row.id,
    href: taskHref(row.id),
    title: row.title,
    dueOn: row.dueOn,
    assignees: row.volunteers.map((volunteer) => volunteer.name),
  }));
