import { Meter, Panel, PanelHeader, Text } from "../../design-system";
import styles from "./analytics.module.css";
import { percent, shortDate } from "./format";
import type { ActiveProject, PanelLoad, Period } from "./model";
import { panelState } from "./panelState";

interface ActiveProjectsProps {
  readonly period: Period;
  readonly load: PanelLoad<readonly ActiveProject[]>;
}

const title = "Active projects";

const contributors = (count: number): string =>
  `${String(count)} ${count === 1 ? "contributor" : "contributors"}`;

export function ActiveProjects({ period, load }: ActiveProjectsProps) {
  const state = panelState({
    period,
    load,
    layout: "list",
    count: 4,
    errorTitle: "Couldn't load active projects",
    empty: (projects) =>
      projects.length === 0
        ? { title: "No active projects", body: "Projects in progress show here with their progress." }
        : null,
  });
  const projects = load.status === "ready" ? load.data : [];
  return (
    <Panel
      label={title}
      state={state}
      header={<PanelHeader title={title} subtitle="Progress and contributors" />}
    >
      <ul className={styles["projects"]}>
        {projects.map((project) => (
          <li key={project.id} className={styles["project"]}>
            <div className={styles["project-top"]}>
              <Text variant="ui-body-medium" tone="primary">
                {project.title}
              </Text>
              <Text variant="ui-caption" tone="subtle">
                {contributors(project.contributors)}
              </Text>
            </div>
            <Meter label={`${project.title} progress`} value={project.progress ?? 0} />
            <Text variant="ui-caption" tone="subtle">
              {`${project.progress === null ? "No tasks yet" : `${percent(project.progress)} done`} · Ends ${shortDate(project.endsOn)}`}
            </Text>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
