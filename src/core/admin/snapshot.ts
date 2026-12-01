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
