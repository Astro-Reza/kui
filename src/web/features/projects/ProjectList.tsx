import type { Route } from "next";
import { ProjectCard } from "../../design-system";
import styles from "./AdminProjects.module.css";
import type { ProjectSummary } from "./model";
import { contributorsLabel, dateRange, editedAgo, typeLabel } from "./view";

interface ProjectListProps {
  readonly projects: readonly ProjectSummary[];
  readonly now: string;
  readonly projectHref: (id: string) => Route;
}

export function ProjectList({ projects, now, projectHref }: ProjectListProps) {
  return (
    <ul className={styles["list"]}>
      {projects.map((project) => (
        <li key={project.id}>
          <ProjectCard
            title={project.title}
            href={projectHref(project.id)}
            edited={editedAgo(project.updatedAt, now)}
            dates={dateRange(project.startsOn, project.endsOn)}
            type={typeLabel(project.type)}
            contributors={contributorsLabel(project.contributors)}
          />
        </li>
      ))}
    </ul>
  );
}
