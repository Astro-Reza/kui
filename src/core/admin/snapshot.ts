import type { LocalDate } from "../shared";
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
  const tasks = retainedTasks(snapshot.tasks, today);
  const kept = new Set(tasks.map((task) => task.id));
  return { ...snapshot, tasks, enrollments: snapshot.enrollments.filter((e) => kept.has(e.taskId)) };
};
