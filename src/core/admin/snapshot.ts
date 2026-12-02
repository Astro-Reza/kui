import type { LocalDate } from "../shared";
import { retainedProjects } from "../projects/retention";
import { retainedTasks } from "../tasks/retention";
import type { Enrollment } from "../enrollment/enrollment";
import type { User } from "../people/user";
import type { Project } from "../projects/project";
import type { Task } from "../tasks/task";

export interface Snapshot {
  readonly users: readonly User[];
  readonly projects: readonly Project[];
  readonly tasks: readonly Task[];
  readonly enrollments: readonly Enrollment[];
}

export const withoutPurgeable = (snapshot: Snapshot, today: LocalDate): Snapshot => {
  const projects = retainedProjects(snapshot.projects, today);
  const liveProjects = new Set(projects.map((project) => project.id));
  const tasks = retainedTasks(snapshot.tasks, today).filter((task) => liveProjects.has(task.projectId));
  const liveTasks = new Set(tasks.map((task) => task.id));
  return {
    ...snapshot,
    projects,
    tasks,
    enrollments: snapshot.enrollments.filter((enrollment) => liveTasks.has(enrollment.taskId)),
  };
};
