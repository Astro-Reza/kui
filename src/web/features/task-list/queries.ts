import { loadProjectList } from "../../server/queries/projects";
import { loadRecentTasks, loadTaskList, loadTaskStats } from "../../server/queries/tasks";
import type { TaskListQueries } from "./model";

export const taskListQueries: TaskListQueries = {
  stats: loadTaskStats,
  recent: loadRecentTasks,
  list: (category) => loadTaskList(category, ""),
  projects: () => loadProjectList(""),
};
