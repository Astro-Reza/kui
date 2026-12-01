import { divisionLabel, LegendRow, Panel, PanelHeader, Text } from "../../design-system";
import styles from "./analytics.module.css";
import { designDivision, divisionOrder } from "./division";
import { percent, periodCopy } from "./format";
import type { DivisionCount, PanelLoad, Period } from "./model";
import { panelState } from "./panelState";

interface DivisionSplitProps {
  readonly period: Period;
  readonly load: PanelLoad<readonly DivisionCount[]>;
}

const title = "Volunteers by division";
const gap = 0.5;

const ordered = (counts: readonly DivisionCount[]): readonly DivisionCount[] =>
  divisionOrder.map(
    (division) => counts.find((count) => count.division === division) ?? { division, volunteers: 0 },
  );

function StackedBar({
  counts,
  total,
}: {
  readonly counts: readonly DivisionCount[];
  readonly total: number;
}) {
  const present = counts.filter((count) => count.volunteers > 0);
  const usable = 100 - gap * Math.max(0, present.length - 1);
  const segments = present.reduce<{
    readonly x: number;
    readonly items: readonly (DivisionCount & { readonly x: number; readonly width: number })[];
  }>(
    (acc, count) => {
      const width = (count.volunteers / total) * usable;
      return { x: acc.x + width + gap, items: [...acc.items, { ...count, x: acc.x, width }] };
    },
    { x: 0, items: [] },
  ).items;
  return (
    <svg viewBox="0 0 100 1" preserveAspectRatio="none" aria-hidden="true" className={styles["stacked"]}>
      {segments.map((segment) => (
        <rect
          key={segment.division}
          x={segment.x}
          y={0}
          width={segment.width}
          height={1}
          className={styles[`segment-${designDivision[segment.division]}`]}
        />
      ))}
    </svg>
  );
}

export function DivisionSplit({ period, load }: DivisionSplitProps) {
  const state = panelState({
    period,
    load,
    layout: "list",
    count: 2,
    errorTitle: "Couldn't load volunteers by division",
    empty: (counts) =>
      counts.every((count) => count.volunteers === 0)
        ? { title: "No active volunteers", body: "Volunteers show here once they are active in this period." }
        : null,
  });
  const counts = load.status === "ready" ? ordered(load.data) : [];
  const total = counts.reduce((sum, count) => sum + count.volunteers, 0);
  return (
    <Panel
      label={title}
      state={state}
      header={
        <PanelHeader
          title={title}
          {...(load.status === "ready"
            ? { subtitle: `${String(total)} active ${periodCopy[period].current.toLowerCase()}` }
            : {})}
        />
      }
    >
      <div className={styles["divisions"]}>
        <StackedBar counts={counts} total={total} />
        <div className={styles["legend-list"]}>
          {counts.map((count) => (
            <LegendRow
              key={count.division}
              swatch={designDivision[count.division]}
              label={divisionLabel[designDivision[count.division]]}
              value={String(count.volunteers)}
              share={percent(total === 0 ? 0 : count.volunteers / total)}
            />
          ))}
        </div>
        <Text variant="ui-body" tone="subtle">
          Division heads are counted in their own division.
        </Text>
      </div>
    </Panel>
  );
}
