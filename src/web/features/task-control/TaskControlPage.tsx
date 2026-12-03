import { ErrorState, Text } from "../../design-system";
import { TryAgain } from "./TryAgain";
import { loadTaskControl } from "./queries";
import styles from "./TaskControl.module.css";
import { TaskControlLive } from "./TaskControlLive";

interface TaskControlPageProps {
  readonly id: string;
  readonly embedded?: boolean;
}

export async function TaskControlPage({ id, embedded = false }: TaskControlPageProps) {
  const loaded = await loadTaskControl(id);
  if (!loaded.ok) {
    return (
      <main className={styles["page"]} data-embedded={embedded ? "true" : undefined}>
        <ErrorState
          title="Couldn't load task control"
          body={
            loaded.error === "unauthorized"
              ? "Sign in as an admin to manage this task."
              : "Something went wrong while loading. Try again."
          }
          action={loaded.error === "unauthorized" ? undefined : <TryAgain />}
        />
      </main>
    );
  }
  if (loaded.value.kind === "missing") {
    return (
      <main className={styles["page"]} data-embedded={embedded ? "true" : undefined}>
        <Text as="p" variant="body-large" tone="secondary">
          That task was not found.
        </Text>
      </main>
    );
  }
  return (
    <main className={styles["page"]} data-embedded={embedded ? "true" : undefined}>
      <TaskControlLive
        key={`${loaded.value.view.status}-${loaded.value.view.backlogReason}-${String(loaded.value.view.points)}`}
        view={loaded.value.view}
      />
    </main>
  );
}
