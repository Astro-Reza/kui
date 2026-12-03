import { ErrorState, Text } from "../../design-system";
import { ProjectControlLive } from "./ProjectControlLive";
import styles from "./ProjectControl.module.css";
import { loadProjectControl } from "./queries";

interface ProjectControlPageProps {
  readonly id: string;
}

export async function ProjectControlPage({ id }: ProjectControlPageProps) {
  const loaded = await loadProjectControl(id);
  if (!loaded.ok) {
    return (
      <main className={styles["page"]}>
        <ErrorState
          title="Couldn't load project control"
          body={
            loaded.error === "unauthorized"
              ? "Sign in as an admin to manage this project."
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
          That project was not found.
        </Text>
      </main>
    );
  }
  return (
    <main className={styles["page"]}>
      <ProjectControlLive
        key={`${loaded.value.view.status}-${String(loaded.value.view.pointsTarget)}`}
        view={loaded.value.view}
      />
    </main>
  );
}
