import Form from "next/form";
import type { ReactNode } from "react";
import { Button, SearchField } from "../../design-system";
import styles from "./AdminProjects.module.css";
import { projectsPath } from "./panels";

interface ProjectsToolbarProps {
  readonly search: string;
  readonly create?: ReactNode;
}

export function ProjectsToolbar({ search, create }: ProjectsToolbarProps) {
  return (
    <div className={styles["toolbar"]}>
      <Form action={projectsPath} role="search" className={styles["search"]}>
        <SearchField
          key={search}
          variant="toolbar"
          label="Search projects"
          placeholder="Search Projects"
          name="q"
          defaultValue={search}
        />
      </Form>
      <Button variant="secondary" icon="sort" disabled>
        Sort
      </Button>
      <Button variant="secondary" icon="view" disabled>
        View
      </Button>
      {create ?? (
        <Button icon="plus" iconPosition="end" disabled>
          Create
        </Button>
      )}
    </div>
  );
}
