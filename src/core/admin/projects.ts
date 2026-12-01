import type { ProjectStatus } from "../projects/project";
import type { UserId } from "../shared";
import { recentFirst, type RecentView } from "../workspace/workspace";
import { newestFirst, projectCard, type ProjectCard } from "./rows";
import type { Snapshot } from "./snapshot";

export type ProjectStats = Readonly<Record<ProjectStatus | "total", number>>;

export const projectStats = (snapshot: Snapshot): ProjectStats => {
  const count = (status: ProjectStatus): number =>
    snapshot.projects.filter((p) => p.status === status).length;
  return {
    total: snapshot.projects.length,
    planned: count("planned"),
    in_progress: count("in_progress"),
    on_hold: count("on_hold"),
    cancelled: count("cancelled"),
    finished: count("finished"),
  };
};

export const projectList = (snapshot: Snapshot, query: string): ProjectCard[] => {
  const needle = query.trim().toLowerCase();
  return snapshot.projects
    .filter((p) => p.title.toLowerCase().includes(needle))
    .map((p) => projectCard(snapshot, p))
    .sort(newestFirst);
};

export const recentProjects = (
  snapshot: Snapshot,
  views: readonly RecentView[],
  viewer: UserId,
): ProjectCard[] =>
  recentFirst(views, viewer, "project").flatMap((view) => {
    const project = snapshot.projects.find((p) => p.id === view.refId);
    return project === undefined ? [] : [projectCard(snapshot, project)];
  });
