import { backend } from "../../server/data/select";
import { loadProjectList, loadProjectStats, loadRecentProjects } from "../../server/queries/projects";
import type { ProjectsQueries } from "./model";

export const projectsQueries: ProjectsQueries = {
  now: async () => (await backend()).clock.now(),
  stats: loadProjectStats,
  list: () => loadProjectList(""),
  recentlyOpened: loadRecentProjects,
};
