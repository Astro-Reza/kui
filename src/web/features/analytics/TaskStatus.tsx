import { Meter, Panel, PanelHeader, Text } from "../../design-system";
import styles from "./analytics.module.css";
import { percent, periodCopy } from "./format";
import type { PanelLoad, Period, TaskStatusCounts } from "./model";
import { panelState } from "./panelState";

interface TaskStatusProps {
  readonly period: Period;
  readonly load: PanelLoad<TaskStatusCounts>;
}

const title = "Tasks by status";

const rows: readonly { readonly key: keyof TaskStatusCounts; readonly label: string }[] = [
  { key: "finished", label: "Finished" },
  { key: "inProgress", label: "In progress" },
  { key: "backlog", label: "Backlog" },
  { key: "preparation", label: "Preparation" },
  { key: "onHold", label: "On hold" },
  { key: "cancelled", label: "Cancelled" },
];

export const totalTasks = (counts: TaskStatusCounts): number =>
  rows.reduce((sum, row) => sum + counts[row.key], 0);

export function TaskStatus({ period, load }: TaskStatusProps) {
  const state = panelState({
    period,
    load,
    layout: "list",
    count: 6,
    errorTitle: "Couldn't load tasks by status",
    empty: (counts) =>
      totalTasks(counts) === 0
        ? {
            title: "No tasks in this period",
            body: "Tasks show here once a project has tasks in this period.",
          }
        : null,
  });
  const counts = load.status === "ready" ? load.data : null;
  const total = counts === null ? 0 : totalTasks(counts);
  const largest = counts === null ? 0 : Math.max(...rows.map((row) => counts[row.key]));
  return (
    <Panel
      label={title}
      state={state}
      header={
        <PanelHeader title={title} subtitle={`All divisions, ${periodCopy[period].current.toLowerCase()}`} />
      }
    >
      {counts !== null && (
        <div className={styles["statuses"]}>
          <ul className={styles["status-list"]}>
            {rows.map((row) => (
              <li key={row.key} className={styles["status-row"]}>
                <Text variant="ui-caption" tone="subtle">
                  {row.label}
                </Text>
                <Meter
                  label={`${row.label} tasks`}
                  value={largest === 0 ? 0 : counts[row.key] / largest}
                  tone={row.key === "finished" ? "accent" : "neutral"}
                />
                <Text variant="ui-caption-medium" tone="primary" align="end">
                  {String(counts[row.key])}
                </Text>
              </li>
            ))}
          </ul>
          <Text variant="ui-body" tone="subtle">
            {`Finished share: ${percent(total === 0 ? 0 : counts.finished / total)} of ${String(total)} tasks`}
          </Text>
        </div>
      )}
    </Panel>
  );
}
