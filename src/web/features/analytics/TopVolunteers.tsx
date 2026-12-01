import { Panel, PanelHeader, RankedRow } from "../../design-system";
import styles from "./analytics.module.css";
import { designDivision } from "./division";
import { periodCopy } from "./format";
import type { PanelLoad, Period, RankedVolunteer } from "./model";
import { panelState } from "./panelState";

interface TopVolunteersProps {
  readonly period: Period;
  readonly load: PanelLoad<readonly RankedVolunteer[]>;
}

const title = "Top volunteers";

export function TopVolunteers({ period, load }: TopVolunteersProps) {
  const state = panelState({
    period,
    load,
    layout: "list",
    count: 6,
    errorTitle: "Couldn't load top volunteers",
    empty: (rows) =>
      rows.every((row) => row.points === 0)
        ? {
            title: "No confirmed points in this period",
            body: "Volunteers rank here once an admin confirms their points. Try a longer period.",
          }
        : null,
  });
  const rows = load.status === "ready" ? load.data.slice(0, 6) : [];
  const top = Math.max(0, ...rows.map((row) => row.points));
  return (
    <Panel
      label={title}
      state={state}
      header={<PanelHeader title={title} subtitle={`Points ${periodCopy[period].current.toLowerCase()}`} />}
    >
      <ol className={styles["ranking"]}>
        {rows.map((row) => (
          <li key={row.id}>
            <RankedRow
              rank={row.rank}
              name={row.name}
              division={designDivision[row.division]}
              points={row.points}
              share={top === 0 ? 0 : row.points / top}
            />
          </li>
        ))}
      </ol>
    </Panel>
  );
}
