import type { Loaded, ProjectsQueries } from "./model";
import { seedNow, seedProjects, seedRecentIds } from "./seed";
import { countByStatus } from "./view";

const loaded = <T>(value: T): Promise<Loaded<T>> => Promise.resolve({ ok: true, value });

export const projectsQueries: ProjectsQueries = {
  now: () => seedNow,
  stats: () => loaded(countByStatus(seedProjects.map((project) => project.status))),
  list: () => loaded(seedProjects),
  recentlyOpened: () =>
    loaded(seedRecentIds.flatMap((id) => seedProjects.filter((project) => project.id === id))),
};
