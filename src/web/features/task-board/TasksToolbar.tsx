import type { Route } from "next";
import Form from "next/form";
import type { ReactNode } from "react";
import { Button, SearchField } from "../../design-system";
import styles from "./AdminTaskBoard.module.css";

interface TasksToolbarProps {
  readonly path: Route;
  readonly search: string;
  readonly create?: ReactNode;
}

export function TasksToolbar({ path, search, create }: TasksToolbarProps) {
  return (
    <div className={styles["toolbar"]}>
      <Form action={path} role="search" className={styles["search"]}>
        <SearchField
          key={search}
          variant="toolbar"
          label="Search tasks"
          placeholder="Search Task"
          name="q"
          defaultValue={search}
        />
      </Form>
      <Button variant="secondary" icon="sort" disabled>
        Sort
      </Button>
      {create ?? (
        <Button icon="plus" iconPosition="end" disabled>
          Create
        </Button>
      )}
    </div>
  );
}
