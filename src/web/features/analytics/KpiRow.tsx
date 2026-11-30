import { MetricCard, Panel } from "../../design-system";
import styles from "./analytics.module.css";
import {
  countDelta,
  decimal,
  decimalDelta,
  percent,
  periodCopy,
  pointsDelta,
  relativeDelta,
  trendOf,
} from "./format";
import type { Kpis, PanelLoad, Period } from "./model";
import { panelState } from "./panelState";

interface KpiRowProps {
  readonly period: Period;
  readonly load: PanelLoad<Kpis>;
}

const label = "Key figures";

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
  const { activeVolunteers, tasksCompleted, averageWeeklyPoints, completedOnTime } = load.data;
  const comparison = periodCopy[period].comparison;
  const onTime = completedOnTime.current;
  const onTimeBefore = completedOnTime.previous;
  return (
    <section aria-label={label} className={styles["kpis"]}>
      <MetricCard
        label="Active volunteers"
        value={String(activeVolunteers.current)}
        delta={countDelta(activeVolunteers)}
        trend={trendOf(activeVolunteers.current - activeVolunteers.previous)}
        comparison={comparison}
      />
      <MetricCard
        label="Tasks completed"
        value={String(tasksCompleted.current)}
        delta={relativeDelta(tasksCompleted)}
        trend={trendOf(tasksCompleted.current - tasksCompleted.previous)}
        comparison={comparison}
      />
      <MetricCard
        label="Avg points per volunteer, weekly"
        value={decimal(averageWeeklyPoints.current)}
        delta={decimalDelta(averageWeeklyPoints)}
        trend={trendOf(
          Number(decimal(averageWeeklyPoints.current)) - Number(decimal(averageWeeklyPoints.previous)),
        )}
        comparison={comparison}
      />
      <MetricCard
        label="Completed on time"
        value={onTime === null ? "—" : percent(onTime)}
        delta={onTime === null || onTimeBefore === null ? "—" : pointsDelta(onTime, onTimeBefore)}
        trend={
          onTime === null || onTimeBefore === null
            ? "flat"
            : trendOf(Math.round(onTime * 100) - Math.round(onTimeBefore * 100))
        }
        comparison={comparison}
      />
    </section>
  );
}
