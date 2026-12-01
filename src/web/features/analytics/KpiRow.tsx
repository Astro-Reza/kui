import { MetricCard, Panel } from "../../design-system";
import styles from "./analytics.module.css";
import { figure, periodCopy, type FigureKind } from "./format";
import type { Kpis, PanelLoad, Period } from "./model";
import { panelState } from "./panelState";

interface KpiRowProps {
  readonly period: Period;
  readonly load: PanelLoad<Kpis>;
}

const label = "Key figures";

const cards: readonly {
  readonly key: Exclude<keyof Kpis, "dates">;
  readonly label: string;
  readonly kind: FigureKind;
}[] = [
  { key: "activeVolunteers", label: "Active volunteers", kind: "count" },
  { key: "tasksCompleted", label: "Tasks completed", kind: "relative" },
  { key: "averageWeeklyPoints", label: "Avg points per volunteer, weekly", kind: "decimal" },
  { key: "completedOnTime", label: "Completed on time", kind: "ratio" },
];

export function KpiRow({ period, load }: KpiRowProps) {
  if (load.status !== "ready") {
    return (
      <Panel
        label={label}
        state={panelState({
          period,
          load,
          layout: "cards",
          count: 4,
          errorTitle: "Couldn't load key figures",
        })}
      />
    );
  }
  return (
    <section aria-label={label} className={styles["kpis"]}>
      {cards.map((card) => {
        const shown = figure(load.data[card.key], card.kind);
        return (
          <MetricCard
            key={card.key}
            label={card.label}
            value={shown.value}
            delta={shown.delta}
            trend={shown.trend}
            comparison={periodCopy[period].comparison}
          />
        );
      })}
    </section>
  );
}
