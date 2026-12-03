import { ErrorState, Text } from "../../design-system";
import { loadTaskControl } from "./queries";
import styles from "./TaskControl.module.css";
import { TaskControlLive } from "./TaskControlLive";

interface TaskControlPageProps {
  readonly id: string;
}

export async function TaskControlPage({ id }: TaskControlPageProps) {
  const loaded = await loadTaskControl(id);
  if (!loaded.ok) {
    return (
      <main className={styles["page"]}>
        <ErrorState
          title="Couldn't load task control"
          body={
            loaded.error === "unauthorized"
              ? "Sign in as an admin to manage this task."
              : "Something went wrong while loading. Try again."
          }
        />
      </main>
    );
  }
  if (loaded.value.kind === "missing") {
    return (
      <main className={styles["page"]}>
        <Text as="p" variant="body-large" tone="secondary">
          That task was not found.
        </Text>
      </main>
    );
  }
  return (
    <main className={styles["page"]}>
      <TaskControlLive
        key={`${loaded.value.view.status}-${String(loaded.value.view.points)}-${loaded.value.view.enrollments.map((row) => `${row.id}:${row.state}`).join(",")}`}
        view={loaded.value.view}
      />
    </main>
  );
}
