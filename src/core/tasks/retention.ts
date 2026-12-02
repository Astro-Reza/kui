import { type LocalDate } from "../shared";
import { isPurgeable, type Task } from "./task";

export const retainedTasks = (tasks: readonly Task[], today: LocalDate): Task[] =>
  tasks.filter((task) => !isPurgeable(task, today));

export const purgeableTasks = (tasks: readonly Task[], today: LocalDate): Task[] =>
  tasks.filter((task) => isPurgeable(task, today));
