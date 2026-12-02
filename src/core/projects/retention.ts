import { type LocalDate } from "../shared";
import { isProjectPurgeable, type Project } from "./project";

export const retainedProjects = (projects: readonly Project[], today: LocalDate): Project[] =>
  projects.filter((project) => !isProjectPurgeable(project, today));

export const purgeableProjects = (projects: readonly Project[], today: LocalDate): Project[] =>
  projects.filter((project) => isProjectPurgeable(project, today));
