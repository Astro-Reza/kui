import { latestProjects, ongoingProjects, topPerformers, upcomingTasks } from "@kui/core/admin";
import type { TaskCategory } from "@kui/core/tasks";
import { adminRead } from "./read";

export const loadTopPerformers = () => adminRead(({ snapshot, today }) => topPerformers(snapshot, today));

export const loadOngoingProjects = () => adminRead(({ snapshot }) => ongoingProjects(snapshot));

export const loadLatestProjects = () => adminRead(({ snapshot }) => latestProjects(snapshot));

export const loadUpcomingTasks = (category: TaskCategory) =>
  adminRead(({ snapshot, today }) => upcomingTasks(snapshot, category, today));
