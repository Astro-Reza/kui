import type { MemorySeed } from "../memory";
import { enrollments } from "./enrollments";
import { projects } from "./projects";
import { tasks } from "./tasks";
import { users } from "./users";
import { recentViews } from "./views";

export { fixtureNow, fixtureToday } from "./clock";
export { fixtureAdminId } from "./builders";
export { seedTotals } from "./totals";

export const fixtureSeed: MemorySeed = {
  users,
  projects,
  tasks,
  enrollments,
  recentViews,
};
