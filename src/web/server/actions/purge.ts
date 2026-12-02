import { purgeableProjects } from "@kui/core/projects";
import { purgeableTasks } from "@kui/core/tasks";
import type { Backend } from "../data/backend";

export const purgeCancelled = async (data: Backend): Promise<void> => {
  const today = data.clock.today();
  await data.projects.remove(purgeableProjects(await data.projects.all(), today).map((p) => p.id));
  await data.tasks.remove(purgeableTasks(await data.tasks.all(), today).map((t) => t.id));
};
