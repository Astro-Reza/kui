import type { ReactNode } from "react";
import { Panel, PanelHeader, SectionHeader, type PanelState } from "../../design-system";
import styles from "./AdminProjects.module.css";

interface ProjectsSectionProps {
  readonly title: string;
  readonly state: PanelState;
  readonly grow?: boolean;
  readonly children?: ReactNode;
}

export function ProjectsSection({ title, state, grow = false, children }: ProjectsSectionProps) {
  if (state.kind !== "content") {
    return <Panel label={title} header={<PanelHeader title={title.toUpperCase()} />} state={state} />;
  }
  return (
    <section aria-label={title} data-state="content" className={grow ? styles["grow"] : styles["section"]}>
      <SectionHeader title={title.toUpperCase()} />
      {children}
    </section>
  );
}
