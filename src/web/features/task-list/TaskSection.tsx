import type { ReactNode } from "react";
import { Panel, PanelHeader, SectionHeader, type PanelState } from "../../design-system";
import styles from "./TaskList.module.css";

interface TaskSectionProps {
  readonly title: string;
  readonly state: PanelState;
  readonly children?: ReactNode;
}

export function TaskSection({ title, state, children }: TaskSectionProps) {
  if (state.kind !== "content") {
    return <Panel label={title} header={<PanelHeader title={title.toUpperCase()} />} state={state} />;
  }
  return (
    <section aria-label={title} data-state="content" className={styles["section"]}>
      <SectionHeader title={title.toUpperCase()} />
      {children}
    </section>
  );
}
