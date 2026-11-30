import type { Division } from "../people/user";
import { membershipYear, type LocalDate } from "../shared";
import { acceptsEnrollment, type TaskCategory } from "../tasks/task";
import {
  newestFirst,
  projectCard,
  standings,
  taskRow,
  type ProjectCard,
  type TaskRow,
  type VolunteerStanding,
} from "./rows";
import type { Snapshot } from "./snapshot";

export interface TopPerformers {
  readonly overall: VolunteerStanding | null;
  readonly byDivision: Readonly<Record<Division, VolunteerStanding | null>>;
}

export const topPerformers = (snapshot: Snapshot, today: LocalDate): TopPerformers => {
  const all = standings(snapshot, membershipYear(today));
  const first = (division: Division): VolunteerStanding | null =>
    all.find((s) => s.division === division) ?? null;
  return {
    overall: all[0] ?? null,
    byDivision: { media_design: first("media_design"), administration: first("administration") },
  };
};

export const ongoingProjects = (snapshot: Snapshot): ProjectCard[] =>
  snapshot.projects
    .filter((p) => p.status === "in_progress")
    .map((p) => projectCard(snapshot, p))
    .sort((a, b) => (a.endsOn < b.endsOn ? -1 : a.endsOn > b.endsOn ? 1 : 0));

export const latestProjects = (snapshot: Snapshot): ProjectCard[] =>
  snapshot.projects.map((p) => projectCard(snapshot, p)).sort(newestFirst);

export const upcomingTasks = (snapshot: Snapshot, category: TaskCategory, today: LocalDate): TaskRow[] =>
  snapshot.tasks
    .filter((t) => t.category === category && acceptsEnrollment(t))
    .map((t) => taskRow(snapshot, t, today))
    .sort((a, b) => a.daysLeft - b.daysLeft || a.position - b.position);
