import { SkeletonGroup, Text } from "../../../design-system";
import styles from "./EditSessionsClient.module.css";
import { controlTitle, type ControlKind } from "./controlRoute";

interface EditSessionLoadingProps {
  readonly kind: ControlKind;
}

function EditSessionLoading({ kind }: EditSessionLoadingProps) {
  const title = controlTitle(kind);
  return (
    <div className={styles["root"]}>
      <section role="region" aria-label={title} aria-busy="true" className={styles["panel"]}>
        <header className={styles["titlebar"]}>
          <Text as="h2" variant="heading-h3" tone="primary">
            {title}
          </Text>
        </header>
        <div className={styles["body"]}>
          <SkeletonGroup layout="list" count={5} />
          <SkeletonGroup layout="table" count={4} />
        </div>
      </section>
    </div>
  );
}

export function TaskEditLoading() {
  return <EditSessionLoading kind="task" />;
}

export function ProjectEditLoading() {
  return <EditSessionLoading kind="project" />;
}
